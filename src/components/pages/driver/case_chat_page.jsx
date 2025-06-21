/* eslint-disable no-unused-vars */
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

const LaywerChatPage = () => {
  const { chatRoomId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const messagesEndRef = useRef(null);

  // State management
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [chatRoom, setChatRoom] = useState(null);
  const [otherUser, setOtherUser] = useState(null);
  const [typingStatus, setTypingStatus] = useState(null);
  const [socket, setSocket] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const [attachmentPreview, setAttachmentPreview] = useState(null);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  // Configuration
  const BASE_URL = "http://127.0.0.1:8000/chat/";
  const WS_URL = "ws://127.0.0.1:8000/ws/chat/";
  const token = localStorage.getItem("token");

  // Initialize current user from localStorage
  useEffect(() => {
    const userData = localStorage.getItem("userData");
    if (!userData) {
      navigate("/login");
      return;
    }

    try {
      const parsedData = JSON.parse(userData);
      const user = parsedData.user || parsedData;

      if (!user?.id) {
        throw new Error("Invalid user data - missing user ID");
      }

      setCurrentUser({
        id: user.id,
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        role: user.role || "customer",
      });
    } catch (err) {
      console.error("Error parsing user data:", err);
      navigate("/login");
    }
  }, [navigate]);

  // WebSocket connection management
  useEffect(() => {
    if (!chatRoomId || !currentUser) return;

    const wsUrl = `ws://${window.location.host}/ws/chat/${chatRoomId}/`;
    const ws = new WebSocket(`${wsUrl}?token=${token}`);

    ws.onopen = () => {
      console.log("WebSocket connected");
      setSocket(ws);
      ws.send(
        JSON.stringify({
          type: "join",
          user_id: currentUser.id,
        })
      );
    };

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      console.log("WebSocket message received:", data);

      switch (data.type) {
        case "chat_message": {
          const formattedMessage = {
            ...data.message,
            sender: data.message.sender || {
              id: data.message.sender_id,
              first_name: data.message.sender_name?.split(" ")[0] || "",
              last_name: data.message.sender_name?.split(" ")[1] || "",
            },
            created_at: data.message.created_at || new Date().toISOString(),
            is_read: data.message.is_read || false,
          };
          setMessages((prev) => [...prev, formattedMessage]);
          if (formattedMessage.sender.id !== currentUser.id) {
            markMessageAsRead(formattedMessage.id);
          }
          break;
        }
        case "typing_status":
          if (data.user_id !== currentUser.id) {
            setTypingStatus(`${otherUser?.first_name || "User"} is typing...`);
            setTimeout(() => setTypingStatus(null), 2000);
          }
          break;
        case "user_status":
          break;
        default:
          console.log("Unhandled message type:", data.type);
      }
      scrollToBottom();
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setSocket(null);
    };

    ws.onerror = (err) => {
      console.error("WebSocket error:", err);
      setError("WebSocket connection error. Please refresh the page.");
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [chatRoomId, currentUser, token, otherUser]);

  // Fetch chat room details and messages
  const fetchChatData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch chat room details
      const roomRes = await axios.get(`${BASE_URL}rooms/${chatRoomId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setChatRoom(roomRes.data);

      // Determine the other participant
      const otherParticipant =
        roomRes.data.client.id === currentUser.id
          ? roomRes.data.lawyer
          : roomRes.data.client;

      setOtherUser({
        id: otherParticipant.id,
        first_name: otherParticipant.full_name.split(" ")[0] || "",
        last_name: otherParticipant.full_name.split(" ")[1] || "",
        email: otherParticipant.email || "",
        role: otherParticipant.role,
        phone_number:
          otherParticipant.phone_number || otherParticipant.phone || "",
      });

      // Fetch messages
      const messagesRes = await axios.get(
        `${BASE_URL}rooms/${chatRoomId}/messages/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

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
      } catch (readError) {
        console.error("Error marking messages as read:", readError);
      }
    } catch (error) {
      console.error("Error fetching chat data:", error);
      setError(
        error.response?.data?.message ||
          "Failed to load chat. Please try again."
      );
      navigate("/customer/cases");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!chatRoomId || !currentUser) return;
    fetchChatData();
  }, [chatRoomId, currentUser, token, navigate]);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Message handling functions
  const handleSendMessage = async () => {
    if (!newMessage.trim() || isSending) return;

    try {
      setIsSending(true);
      setError(null);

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

      // Refresh the page after successful message send
      window.location.reload();

    } catch (error) {
      console.error("Error sending message:", error);
      const errorMsg = error.response?.data?.message || 
                      error.response?.data?.detail || 
                      "Failed to send message. Please try again.";
      setError(errorMsg);
    } finally {
      setIsSending(false);
    }
  };

  const handleTyping = (isTyping) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: "typing",
          is_typing: isTyping,
          chat_room_id: chatRoomId,
        })
      );
    }
  };

  const markMessageAsRead = async (messageId) => {
    try {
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
      console.error("Error marking message as read:", error);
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

  if (!currentUser || !chatRoom) {
    return null;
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
          <p className="text-sm">Case: {chatRoom?.case_number || "N/A"}</p>
        </div>
        <div className="text-xs flex items-center">
          {socket ? (
            <span className="flex items-center">
              <span className="w-2 h-2 rounded-full bg-green-500 mr-1"></span>
              Connected
            </span>
          ) : (
            <span className="flex items-center">
              <span className="w-2 h-2 rounded-full bg-red-500 mr-1"></span>
              Disconnected
            </span>
          )}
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
                        onClick={() =>
                          window.open(message.attachment, "_blank")
                        }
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
        {error && (
          <div className="mb-2 p-2 bg-red-100 text-red-700 rounded text-sm">
            {error}
            <button 
              onClick={() => setError(null)} 
              className="float-right font-bold"
            >
              ×
            </button>
          </div>
        )}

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
                handleTyping(e.target.value.length > 0);
              }}
              onKeyPress={handleKeyPress}
              onBlur={() => handleTyping(false)}
              placeholder={t("Type your message...")}
              className="w-full border text-gray-700 rounded-lg py-2 px-3 pr-10 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
              rows="1"
              disabled={isSending}
            />
          </div>

          <button
            onClick={handleSendMessage}
            disabled={isSending || !newMessage.trim()}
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


export default LaywerChatPage;
