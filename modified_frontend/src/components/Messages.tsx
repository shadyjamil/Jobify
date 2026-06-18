import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Send, Search, Phone, Video, MoreVertical, ArrowLeft } from "lucide-react";
import { AuthDialog } from "./AuthDialog";

interface MessagesProps {
  isAuthenticated: boolean;
  onNavigate: (section: string) => void;
}

export function Messages({ isAuthenticated, onNavigate }: MessagesProps) {
  const [selectedChat, setSelectedChat] = useState(1);
  const [messageInput, setMessageInput] = useState("");
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  const checkAuth = () => {
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      return false;
    }
    return true;
  };

  const handleSendMessage = () => {
    if (!checkAuth()) return;
    if (messageInput.trim()) {
      // Handle send message
      setMessageInput("");
    }
  };

  const conversations = [
    {
      id: 1,
      name: "Sarah Johnson",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
      lastMessage: "Thanks for connecting! Would love to discuss the opportunity.",
      time: "2m ago",
      unread: 2,
      online: true,
    },
    {
      id: 2,
      name: "Michael Chen",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      lastMessage: "Great! Let's schedule a meeting for next week.",
      time: "1h ago",
      unread: 0,
      online: true,
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
      lastMessage: "I'll send you the project details shortly.",
      time: "3h ago",
      unread: 1,
      online: false,
    },
    {
      id: 4,
      name: "David Kim",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
      lastMessage: "Looking forward to working with you!",
      time: "Yesterday",
      unread: 0,
      online: false,
    },
    {
      id: 5,
      name: "TechCorp HR",
      avatar: "https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=100&h=100&fit=crop",
      lastMessage: "Your interview is scheduled for tomorrow at 2 PM.",
      time: "2 days ago",
      unread: 0,
      online: true,
    },
  ];

  const messages = [
    {
      id: 1,
      sender: "them",
      text: "Hi! I saw your profile and I'm impressed with your experience.",
      time: "10:30 AM",
    },
    {
      id: 2,
      sender: "me",
      text: "Thank you! I'd be happy to discuss potential opportunities.",
      time: "10:32 AM",
    },
    {
      id: 3,
      sender: "them",
      text: "Thanks for connecting! Would love to discuss the opportunity.",
      time: "10:35 AM",
    },
    {
      id: 4,
      sender: "me",
      text: "That sounds great! When would be a good time for you?",
      time: "10:36 AM",
    },
    {
      id: 5,
      sender: "them",
      text: "How about tomorrow afternoon? I'm free after 2 PM.",
      time: "10:40 AM",
    },
  ];

  const currentChat = conversations.find((c) => c.id === selectedChat);

  return (
    <div className="min-h-screen bg-gray-50 py-12 w-full">
      <AuthDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        onLogin={() => {
          setShowAuthDialog(false);
          onNavigate("login");
        }}
        onSignup={() => {
          setShowAuthDialog(false);
          onNavigate("signup");
        }}
      />
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => onNavigate("network")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Network
        </Button>

        <div className="mb-8">
          <h1 className="text-4xl mb-4">Messages</h1>
          <p className="text-xl text-gray-600">
            Connect and communicate with your professional network
          </p>
        </div>

        <Card className="h-[600px]">
          <div className="grid md:grid-cols-3 h-full">
            {/* Conversations List */}
            <div className="border-r">
              <CardHeader className="border-b">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search messages..."
                    className="pl-10"
                    onFocus={() => checkAuth()}
                  />
                </div>
              </CardHeader>
              <ScrollArea className="h-[500px]">
                <div className="divide-y">
                  {conversations.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => {
                        if (checkAuth()) setSelectedChat(conv.id);
                      }}
                      className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                        selectedChat === conv.id ? "bg-green-50" : ""
                      }`}
                    >
                      <div className="flex gap-3">
                        <div className="relative">
                          <img
                            src={conv.avatar}
                            alt={conv.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                          {conv.online && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                            <h3 className="text-sm truncate">{conv.name}</h3>
                            <span className="text-xs text-gray-500 flex-shrink-0">
                              {conv.time}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <p className="text-sm text-gray-600 truncate">
                              {conv.lastMessage}
                            </p>
                            {conv.unread > 0 && (
                              <Badge className="bg-green-600 ml-2 flex-shrink-0">
                                {conv.unread}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Chat Area */}
            <div className="md:col-span-2 flex flex-col">
              {/* Chat Header */}
              <CardHeader className="border-b">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={currentChat?.avatar}
                        alt={currentChat?.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      {currentChat?.online && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>
                    <div>
                      <h3>{currentChat?.name}</h3>
                      <p className="text-sm text-gray-500">
                        {currentChat?.online ? "Active now" : "Offline"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => checkAuth()}>
                      <Phone className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => checkAuth()}>
                      <Video className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => checkAuth()}>
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.sender === "me" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-3 ${
                          msg.sender === "me"
                            ? "bg-green-600 text-white"
                            : "bg-gray-100 text-gray-900"
                        }`}
                      >
                        <p className="text-sm">{msg.text}</p>
                        <p
                          className={`text-xs mt-1 ${
                            msg.sender === "me" ? "text-green-100" : "text-gray-500"
                          }`}
                        >
                          {msg.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Message Input */}
              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onFocus={() => checkAuth()}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        handleSendMessage();
                      }
                    }}
                    className="flex-1"
                  />
                  <Button
                    onClick={handleSendMessage}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
