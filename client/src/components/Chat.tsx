import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ChatMessage, PlayerInRoom } from '../types';
import { AvatarDisplay } from './Avatar';

interface ChatProps {
  messages: ChatMessage[];
  myId: string;
  players: PlayerInRoom[];
  onSend: (content: string, targetId?: string) => void;
  disabled?: boolean;
}

export default function Chat({ messages, myId, players, onSend, disabled }: ChatProps) {
  const { t } = useTranslation();
  const [input, setInput] = useState('');
  const [privateTarget, setPrivateTarget] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const baseInputRef = useRef<string>(''); // Store input without interim results

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Voice input setup
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognitionCtor: (new () => SpeechRecognition) | undefined = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognitionCtor) {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (e: SpeechRecognitionEvent) => {
        let interimTranscript = '';
        let finalTranscript = '';
        
        for (let i = (e as SpeechRecognitionEvent & { resultIndex?: number }).resultIndex ?? 0; i < e.results.length; i++) {
          const transcript = e.results[i][0].transcript;
          if (e.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }
        
        if (finalTranscript) {
          // Add final transcript to base input
          baseInputRef.current = baseInputRef.current + finalTranscript;
          setInput(baseInputRef.current);
        } else if (interimTranscript) {
          // Show interim results in real-time
          setInput(baseInputRef.current + interimTranscript);
        }
      };
      recognition.onend = () => {
        setIsListening(false);
        // When recognition ends, ensure base input is synced with current input
        baseInputRef.current = inputRef.current?.value || '';
      };
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleVoice = useCallback(() => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      // Sync base input when stopping
      baseInputRef.current = input;
    } else {
      // Save current input as base when starting
      baseInputRef.current = input;
      recognitionRef.current.start();
      setIsListening(true);
    }
  }, [isListening, input]);

  const handleSend = () => {
    if (!input.trim() || disabled) return;
    onSend(input.trim(), privateTarget || undefined);
    setInput('');
    baseInputRef.current = '';
  };

  const targetPlayer = privateTarget ? players.find(p => p.id === privateTarget) : null;

  return (
    <div className="flex flex-col h-full">
      {/* Private target indicator */}
      {privateTarget && targetPlayer && (
        <div className="flex items-center gap-2 px-3 py-2 bg-purple-100/50 border-b border-purple-200/50 text-sm">
          <span className="text-purple-700">🔒</span>
          <span className="text-purple-800">{t('game.privateTo', { name: targetPlayer.name })}</span>
          <button onClick={() => setPrivateTarget(null)} className="ms-auto text-gray-600 hover:text-gray-800">✕</button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        {messages.length === 0 && (
          <div className="text-center text-gray-600 text-sm mt-8">
            {t('game.typeMessage')}
          </div>
        )}
        {messages.map(msg => {
          const targetPlayer = msg.isPrivate && msg.targetId ? players.find(p => p.id === msg.targetId) : null;
          return (
            <MessageBubble
              key={msg.id}
              message={msg}
              isMe={msg.playerId === myId}
              player={players.find(p => p.id === msg.playerId)}
              targetPlayer={targetPlayer ?? undefined}
              onPrivateReply={() => setPrivateTarget(msg.playerId !== myId ? msg.playerId : null)}
            />
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/40 p-3">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => {
              setInput(e.target.value);
              // Update base input when typing manually (when not listening)
              if (!isListening) {
                baseInputRef.current = e.target.value;
              }
            }}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder={t('game.typeMessage')}
            disabled={disabled}
            className="input-field flex-1 py-2 text-sm bg-dark-700/80 border-white/60 text-white placeholder-gray-400"
          />
          {recognitionRef.current && (
            <button
              onClick={toggleVoice}
              className={`p-2 rounded-xl transition-all ${isListening ? 'bg-accent-rose text-white animate-pulse' : 'bg-white/50 text-gray-700 hover:bg-white/70 border border-white/60'}`}
              title={t('game.voiceInput')}
            >
              🎤
            </button>
          )}
          <button
            onClick={handleSend}
            disabled={!input.trim() || disabled}
            className="btn-primary py-2 px-4 text-sm"
          >
            {t('game.send')}
          </button>
        </div>

        {/* Private selector */}
        {players.filter(p => p.id !== myId && p.isOnline).length > 0 && (
          <div className="flex items-center gap-2 mt-2 overflow-x-auto pb-1">
            <span className="text-xs text-gray-700 flex-shrink-0">{t('game.sendPrivate')}:</span>
            {players.filter(p => p.id !== myId && (p.isOnline || p.isAI)).map(p => (
              <button
                key={p.id}
                onClick={() => setPrivateTarget(privateTarget === p.id ? null : p.id)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs transition-all flex-shrink-0 ${
                  privateTarget === p.id
                    ? 'bg-white/70 text-gray-900 border border-white/80'
                    : 'bg-white/50 text-gray-700 hover:bg-white/70 border border-white/60'
                }`}
              >
                <AvatarDisplay config={p.avatar} size={16} avatarUrl={p.avatarUrl} mode="lobby" />
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface MessageBubbleProps {
  message: ChatMessage;
  isMe: boolean;
  player?: PlayerInRoom;
  targetPlayer?: PlayerInRoom;
  onPrivateReply: () => void;
}

function MessageBubble({ message, isMe, player, targetPlayer, onPrivateReply }: MessageBubbleProps) {
  const { t } = useTranslation();
  const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const displayName = message.playerName;

  return (
    <div className={`flex gap-2 group ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isMe && player && (
        <div className="flex-shrink-0 mt-1">
          <AvatarDisplay config={player.avatar} size={28} avatarUrl={player.avatarUrl} mode="lobby" />
        </div>
      )}
      <div className={`flex flex-col gap-0.5 max-w-[80%] ${isMe ? 'items-end' : 'items-start'}`}>
        {!isMe && (
          <span className="text-xs text-gray-700 px-1">{displayName}</span>
        )}
        <div
          className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${
            message.isPrivate
              ? 'bg-purple-100/60 border border-purple-200/60 text-purple-900 rounded-bl-md'
              : isMe
                ? 'bg-primary-600 text-white rounded-br-md'
                : 'bg-white/60 text-gray-900 rounded-bl-md border border-white/80'
          }`}
        >
          {message.isPrivate && (
            <>
              <span className="text-xs text-purple-700 mr-1">🔒</span>
              {targetPlayer && (
                <span className="text-xs text-purple-800 mr-1">
                  {t('game.privateTo', { name: targetPlayer.name })}
                </span>
              )}
            </>
          )}
          {message.content}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-xs text-gray-600">{time}</span>
          {!isMe && (
            <button onClick={onPrivateReply} className="text-xs text-gray-600 hover:text-purple-700">
              🔒
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
