/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPaperPlane,
  faSpinner,
  faChevronLeft,
  faPaperclip,
  faCheckDouble,
  faCheck,
  faUser,
  faUserTie,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";
import TimeAgo from "react-timeago";
import { io } from "socket.io-client";

const ClientChatPage = () => {
  const { chatRoomId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const messagesEndRef = useRef(null);


  useEffect(() => {
    if (!chatRoomId) {
      console.error("Chat room ID is required");
      navigate("/customer/cases", { replace: true });
      return;
    }
  }, [chatRoomId, navigate]);

  // State management
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [chatRoom, setChatRoom] = useState(null);
  const [otherUser, setOtherUser] = useState(null);
  const [typingStatus, setTypingStatus] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [socket, setSocket] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const [attachmentPreview, setAttachmentPreview] = useState(null);
  const [error, setError] = useState(null);

  // Configuration
  const BASE_URL = "http://127.0.0.1:8000/chat/";
  const WS_URL = "ws://127.0.0.1:8000/ws/chat/";
  const token = localStorage.getItem("token");
  const userData = JSON.parse(localStorage.getItem("userData"));
  const currentUser = userData?.user;

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Fetch chat room details and messages
  useEffect(() => {
  const fetchChatData = async () => {
    if (!chatRoomId) {
      console.error("Chat room ID is required");
      navigate("/customer/cases", { replace: true });
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      console.log("[Chat] Fetching chat room data...");
      const roomRes = await axios.get(`${BASE_URL}rooms/${chatRoomId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!roomRes.data) {
        throw new Error("No chat room data received");
      }
      
      console.log("[Chat] Room data:", roomRes.data);
      setChatRoom(roomRes.data);
      
      // Determine the other participant
      const otherParticipant = roomRes.data.client.user.id === currentUser.id 
        ? roomRes.data.lawyer.user 
        : roomRes.data.client.user;
      setOtherUser(otherParticipant);
      
      console.log("[Chat] Fetching messages...");
      const messagesRes = await axios.get(
        `${BASE_URL}rooms/${chatRoomId}/messages/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      console.log("[Chat] Messages received:", messagesRes.data);
      setMessages(messagesRes.data || []);
      
      // Mark messages as read
      try {
        await axios.post(
          `${BASE_URL}rooms/${chatRoomId}/mark-read/`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        console.log("[Chat] Messages marked as read");
      } catch (readError) {
        console.error("[Chat] Error marking messages as read:", readError);
      }
      
    } catch (error) {
      console.error("[Chat] Error fetching chat data:", error);
      setError(error.response?.data?.message || "Failed to load chat. Please try again.");
      navigate("/customer/cases");
    } finally {
      setIsLoading(false);
    }
  };

  fetchChatData();

  return () => {
    if (socket) {
      console.log("[Chat] Cleaning up WebSocket connection");
      socket.disconnect();
    }
  };
}, [chatRoomId]);

  // WebSocket connection and event handlers
  useEffect(() => {
    if (!chatRoomId || !otherUser) return;

    console.log("[Chat] Initializing WebSocket connection...");
    const newSocket = io(WS_URL, {
      path: "/ws/socket.io",
      transports: ["websocket"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      query: {
        token: token,
      },
    });

    // Connection events
    newSocket.on("connect", () => {
      console.log("[Chat] WebSocket connected, joining room:", chatRoomId);
      newSocket.emit("join", { chat_room_id: chatRoomId });
    });

    newSocket.on("disconnect", (reason) => {
      console.log("[Chat] WebSocket disconnected:", reason);
    });

    newSocket.on("connect_error", (err) => {
      console.error("[Chat] WebSocket connection error:", err);
      setError("Connection error. Please refresh the page.");
    });

    // Message events
    newSocket.on("message", (message) => {
      console.log("[Chat] New message received:", message);
      setMessages((prev) => [...prev, message]);
      
      // If message is from the other user, mark as read
      if (message.sender.id !== currentUser.id) {
        markMessageAsRead(message.id);
      }
      
      scrollToBottom();
    });

    newSocket.on("typing", (data) => {
      console.log("[Chat] Typing event:", data);
      if (data.user_id !== currentUser.id) {
        setTypingStatus(`${otherUser.first_name} is typing...`);
        setTimeout(() => setTypingStatus(null), 2000);
      }
    });

    newSocket.on("read_receipt", (data) => {
      console.log("[Chat] Read receipt:", data);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === data.message_id ? { ...msg, is_read: true } : msg
        )
      );
    });

    setSocket(newSocket);

    return () => {
      console.log("[Chat] Cleaning up WebSocket");
      newSocket.disconnect();
    };
  }, [chatRoomId, otherUser]);

  // Message handling functions
  const handleSendMessage = async () => {
    if ((!newMessage.trim() && !attachment) || isSending) return;

    try {
      setIsSending(true);
      console.log("[Chat] Sending message...");
      
      const formData = new FormData();
      formData.append("content", newMessage);
      if (attachment) {
        formData.append("attachment", attachment);
      }

      const response = await axios.post(
        `${BASE_URL}rooms/${chatRoomId}/messages/create/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      
      console.log("[Chat] Message sent:", response.data);

      // Emit typing stopped
      if (socket) {
        socket.emit("typing", { is_typing: false, chat_room_id: chatRoomId });
      }

      setNewMessage("");
      setAttachment(null);
      setAttachmentPreview(null);
    } catch (error) {
      console.error("[Chat] Error sending message:", error);
      setError("Failed to send message. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const handleTyping = () => {
    if (socket) {
      if (newMessage && !isTyping) {
        socket.emit("typing", { is_typing: true, chat_room_id: chatRoomId });
        setIsTyping(true);
      } else if (!newMessage && isTyping) {
        socket.emit("typing", { is_typing: false, chat_room_id: chatRoomId });
        setIsTyping(false);
      }
    }
  };

  const markMessageAsRead = async (messageId) => {
    try {
      console.log("[Chat] Marking message as read:", messageId);
      await axios.post(
        `${BASE_URL}messages/${messageId}/mark-read/`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, is_read: true } : msg
        )
      );
    } catch (error) {
      console.error("[Chat] Error marking message as read:", error);
    }
  };

  // Attachment handling
  const handleAttachmentChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("File size too large. Maximum 10MB allowed.");
      return;
    }

    setAttachment(file);
    
    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAttachmentPreview(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeAttachment = () => {
    setAttachment(null);
    setAttachmentPreview(null);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
        <p className="mt-4 text-gray-600">Loading chat...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100 p-4">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md w-full text-center">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => navigate("/customer/cases")}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
          >
            Back to Cases
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Chat header */}
      <div className="bg-red-800 text-white p-4 flex items-center justify-between shadow-md">
        <button
          onClick={() => navigate("/customer/cases")}
          className="flex items-center hover:bg-red-700 p-2 rounded"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="mr-2" />
          {t("Back")}
        </button>
        
        <div className="flex items-center">
          <div className="relative">
            {otherUser?.role === "lawyer" ? (
              <FontAwesomeIcon
                icon={faUserTie}
                className="w-8 h-8 rounded-full bg-white text-red-800 p-2"
              />
            ) : (
              <FontAwesomeIcon
                icon={faUser}
                className="w-8 h-8 rounded-full bg-white text-red-800 p-2"
              />
            )}
          </div>
          <div className="ml-3">
            <h2 className="font-semibold">
              {otherUser?.first_name} {otherUser?.last_name}
            </h2>
            <p className="text-xs opacity-80">
              {otherUser?.role === "lawyer" ? "Lawyer" : "Client"}
            </p>
          </div>
        </div>
        
        <div>
          <p className="text-sm">
            Case: {chatRoom?.case?.case_number || "N/A"}
          </p>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <p className="text-lg mb-2">No messages yet</p>
            <p className="text-sm">Start the conversation with your lawyer</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex mb-4 ${
                message.sender.id === currentUser.id
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-xs md:max-w-md lg:max-w-lg rounded-lg p-3 ${
                  message.sender.id === currentUser.id
                    ? "bg-red-100 text-gray-800"
                    : "bg-white text-gray-800 shadow"
                }`}
              >
                {message.sender.id !== currentUser.id && (
                  <div className="font-semibold text-sm mb-1">
                    {message.sender.first_name} {message.sender.last_name}
                  </div>
                )}
                
                {message.content && (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}
                
                {message.attachment && (
                  <div className="mt-2">
                    {message.attachment_type === "image" ? (
                      <img
                        src={message.attachment}
                        alt="Attachment"
                        className="max-w-full h-auto rounded max-h-64 cursor-pointer"
                        onClick={() => window.open(message.attachment, "_blank")}
                      />
                    ) : (
                      <a
                        href={message.attachment}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-blue-600 hover:text-blue-800"
                      >
                        <FontAwesomeIcon icon={faPaperclip} className="mr-1" />
                        {message.attachment_name || "Download file"}
                      </a>
                    )}
                  </div>
                )}
                
                <div className="flex items-center justify-end mt-1 space-x-1 text-xs text-gray-500">
                  <TimeAgo date={message.created_at} />
                  {message.sender.id === currentUser.id && (
                    <span className="ml-1">
                      {message.is_read ? (
                        <FontAwesomeIcon
                          icon={faCheckDouble}
                          className="text-blue-500"
                        />
                      ) : (
                        <FontAwesomeIcon icon={faCheck} />
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        
        {typingStatus && (
          <div className="flex justify-start mb-4">
            <div className="bg-white text-gray-800 rounded-lg p-3 shadow">
              <div className="flex items-center">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <span className="ml-2 text-sm">{typingStatus}</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message input area */}
      <div className="bg-white border-t p-4 shadow-md">
        {attachmentPreview && (
          <div className="relative mb-2">
            <img
              src={attachmentPreview}
              alt="Preview"
              className="h-20 w-20 object-cover rounded border"
            />
            <button
              onClick={removeAttachment}
              className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-700"
              aria-label="Remove attachment"
            >
              ×
            </button>
          </div>
        )}
        
        <div className="flex items-center">
          <label className="cursor-pointer mr-2 hover:text-red-600 transition-colors">
            <FontAwesomeIcon icon={faPaperclip} className="text-gray-600" />
            <input
              type="file"
              onChange={handleAttachmentChange}
              className="hidden"
              accept="image/*, .pdf, .doc, .docx"
              aria-label="Attach file"
            />
          </label>
          
          <div className="flex-1 relative">
            <textarea
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                handleTyping();
              }}
              onKeyPress={handleKeyPress}
              placeholder={t("Type your message...")}
              className="w-full border rounded-lg py-2 px-3 pr-10 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
              rows="1"
              disabled={isSending}
            />
          </div>
          
          <button
            onClick={handleSendMessage}
            disabled={isSending || (!newMessage.trim() && !attachment)}
            className="ml-2 bg-red-600 text-white rounded-full w-10 h-10 flex items-center justify-center disabled:opacity-50 hover:bg-red-700 transition-colors"
            aria-label="Send message"
          >
            {isSending ? (
              <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
            ) : (
              <FontAwesomeIcon icon={faPaperPlane} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientChatPage;