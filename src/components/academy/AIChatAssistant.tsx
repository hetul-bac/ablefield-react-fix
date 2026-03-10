import { useState } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  MessageSquare,
  Send,
  X,
  Minimize2,
  Maximize2,
  GraduationCap,
  Eye,
} from "lucide-react";
import { SparkleIcon } from "../ui/sparkle-icon";
import { motion, AnimatePresence } from "motion/react";
import { askAssistant, AvatarType } from "../../lib/api/assistant";
import { cn } from "../ui/utils";
import { useCurrentUser } from "../../hooks/useAuth";

interface AIChatAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  avatar?: AvatarType;
  timestamp: Date;
}

export function AIChatAssistant({ isOpen, onClose }: AIChatAssistantProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarType | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { data: currentUser } = useCurrentUser();

  const avatarConfig = {
    instructor: {
      name: "Platform Advisor",
      icon: GraduationCap,
      color: "bg-brand-teal",
      borderColor: "border-brand-teal",
      description: "Your accessibility & compliance guide",
      welcomeMessage:
        "Hello! I'm Platform Advisor. I'm here to help with accessibility testing, compliance requirements, platform features, integrations, and course recommendations. What would you like to explore?",
      questions: [
        "How do I run my first accessibility scan?",
        "What is WCAG 2.1 Level AA compliance?",
        "How do I configure connector integrations?",
        "Explain HIPAA compliance requirements",
        "What are the different user roles in Ablefield?",
      ],
    },
    auditor: {
      name: "Auditor",
      icon: Eye,
      color: "bg-purple-600",
      borderColor: "border-purple-600",
      description: "Expert compliance and reporting assistant",
      welcomeMessage:
        "Hi! I'm your Auditor assistant. I can help you understand compliance requirements, explain policy clauses, and guide you through policy creation. What would you like to know?",
      questions: [
        "How do I generate an audit report?",
        "What evidence is needed for compliance?",
        "How do I track control failures?",
        "Explain audit trail requirements",
        "What reports do auditors need?",
      ],
    },
  };

  const currentAvatar = selectedAvatar ? avatarConfig[selectedAvatar] : null;

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const userId = currentUser?.id;
      const orgId = currentUser?.company_memberships?.[0]?.id;

      const response = await askAssistant(
        inputMessage.trim(),
        selectedAvatar || "instructor",
        userId,
        orgId
      );

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response.message,
        isUser: false,
        avatar: selectedAvatar || "instructor",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Sorry, I'm having trouble responding right now. Please try again.",
        isUser: false,
        avatar: selectedAvatar || "instructor",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Avatar Selection Screen
  if (!selectedAvatar) {
    return (
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className='fixed right-6 bottom-6 z-50'
            style={{
              width: "400px",
              height: "auto",
            }}
          >
            <Card className='flex flex-col overflow-hidden border-brand-blue/30 dark:border-brand-blue/50 shadow-2xl'>
              {/* Selection Header */}
              <div className='p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-b border-brand-blue/30 dark:border-brand-blue/50'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 rounded-full bg-brand-blue flex items-center justify-center'>
                      <MessageSquare className='w-5 h-5 text-white' />
                    </div>
                    <div>
                      <h3 className='text-sm font-medium'>AbleAI Assistant</h3>
                      <p className='text-xs text-muted-foreground'>
                        Choose your assistant
                      </p>
                    </div>
                  </div>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='h-8 w-8 p-0'
                    onClick={onClose}
                  >
                    <X className='w-4 h-4' />
                  </Button>
                </div>
              </div>

              {/* Avatar Options */}
              <div className='p-6 space-y-3 bg-gray-50/50 dark:bg-gray-900/20'>
                <p className='text-sm text-muted-foreground mb-4'>
                  Select an assistant to help you:
                </p>
                {(Object.keys(avatarConfig) as AvatarType[]).map((avatar) => {
                  const config = avatarConfig[avatar];
                  const Icon = config.icon;
                  return (
                    <motion.button
                      key={avatar}
                      onClick={() => setSelectedAvatar(avatar)}
                      className='w-full p-4 rounded-lg border-2 bg-white dark:bg-[oklch(0.205_0_0)] hover:border-brand-blue transition-all text-left'
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className='flex items-start gap-3'>
                        <div
                          className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0",
                            config.color
                          )}
                        >
                          <Icon className='w-6 h-6 text-white' />
                        </div>
                        <div className='flex-1'>
                          <h4 className='text-sm font-medium mb-1'>
                            {config.name}
                          </h4>
                          <p className='text-xs text-muted-foreground'>
                            {config.description}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // Chat Interface (after avatar selection)
  if (!currentAvatar) return null;

  const CurrentIcon = currentAvatar.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className='fixed right-6 bottom-6 z-50'
          style={{
            width: isMinimized ? "320px" : "400px",
            height: isMinimized ? "60px" : "600px",
          }}
        >
          <Card className='h-full flex flex-col overflow-hidden border-brand-blue/30 dark:border-brand-blue/50 shadow-2xl'>
            {/* Chat Header */}
            <div className='p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-b border-brand-blue/30 dark:border-brand-blue/50'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <div
                    className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center relative",
                      currentAvatar.color
                    )}
                  >
                    <CurrentIcon className='w-6 h-6 text-white' />
                    <div className='absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white' />
                  </div>
                  <div className='flex-1'>
                    <h3 className='text-base font-semibold'>
                      {currentAvatar.name}
                    </h3>
                    <p className='text-xs text-muted-foreground'>
                      {currentAvatar.description}
                    </p>
                  </div>
                </div>
                <div className='flex items-center gap-1'>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='h-8 w-8 p-0'
                    onClick={() => setIsMinimized(!isMinimized)}
                  >
                    {isMinimized ? (
                      <Maximize2 className='w-4 h-4' />
                    ) : (
                      <Minimize2 className='w-4 h-4' />
                    )}
                  </Button>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='h-8 w-8 p-0'
                    onClick={onClose}
                  >
                    <X className='w-4 h-4' />
                  </Button>
                </div>
              </div>
            </div>

            {/* Chat Messages - Only show when not minimized */}
            {!isMinimized && (
              <>
                <div className='flex-1 overflow-y-auto p-6 space-y-4 bg-white dark:bg-[oklch(0.205_0_0)]'>
                  {/* Welcome Message - Always show */}
                  <div className='flex items-start gap-3'>
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                        currentAvatar.color
                      )}
                    >
                      <SparkleIcon className='w-5 h-5 text-white' />
                    </div>
                    <div className='flex-1 bg-blue-50 dark:bg-blue-950/20 rounded-2xl rounded-tl-none p-4'>
                      <p className='text-sm leading-relaxed'>
                        {currentAvatar.welcomeMessage}
                      </p>
                    </div>
                  </div>

                  {/* Chat Messages */}
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex items-start gap-3",
                        message.isUser && "flex-row-reverse"
                      )}
                    >
                      {!message.isUser && (
                        <div
                          className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                            message.avatar
                              ? avatarConfig[message.avatar].color
                              : currentAvatar.color
                          )}
                        >
                          {message.avatar ? (
                            (() => {
                              const Icon = avatarConfig[message.avatar].icon;
                              return <Icon className='w-5 h-5 text-white' />;
                            })()
                          ) : (
                            <SparkleIcon className='w-5 h-5 text-white' />
                          )}
                        </div>
                      )}
                      <div
                        className={cn(
                          "flex-1 rounded-2xl p-4",
                          message.isUser
                            ? "bg-brand-blue text-white rounded-tr-none"
                            : "bg-blue-50 dark:bg-blue-950/20 rounded-tl-none"
                        )}
                      >
                        <p className='text-sm leading-relaxed whitespace-pre-wrap'>
                          {message.text}
                        </p>
                      </div>
                    </div>
                  ))}

                  {/* Loading Indicator */}
                  {isLoading && (
                    <div className='flex items-start gap-3'>
                      <div
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
                          currentAvatar.color
                        )}
                      >
                        <SparkleIcon className='w-5 h-5 text-white' />
                      </div>
                      <div className='flex-1 bg-blue-50 dark:bg-blue-950/20 rounded-2xl rounded-tl-none p-4'>
                        <div className='flex gap-1.5'>
                          <div className='w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]' />
                          <div className='w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]' />
                          <div className='w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]' />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Chat Input */}
                <div className='p-4 border-t bg-white dark:bg-[oklch(0.205_0_0)]'>
                  <div className='flex items-center gap-3 bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-3'>
                    <Input
                      placeholder={`Ask about policy requirements...`}
                      className='flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-0'
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      disabled={isLoading}
                    />
                    <Button
                      size='icon'
                      className='bg-brand-blue hover:bg-brand-blue/90 text-white rounded-full h-10 w-10 flex-shrink-0'
                      onClick={handleSendMessage}
                      disabled={!inputMessage.trim() || isLoading}
                    >
                      <Send className='w-5 h-5' />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
