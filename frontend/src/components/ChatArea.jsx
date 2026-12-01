import React, { useEffect } from "react";
import Nav from "./Nav";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import getMessages from "../api/getMessages";
import { useSelector, useDispatch } from "react-redux";
import { setArtifacts, setMessages } from "../redux/messageslice";

const ChatArea = () => {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const dispatch = useDispatch();

  useEffect(() => {
    // Ignore responses from a previously selected conversation (stale fetch).
    let cancelled = false;

    const getMsg = async () => {
      // New chat (nothing selected) or a brand-new empty conversation:
      // wipe whatever the previously opened chat left in the store.
      if (!selectedConversation || selectedConversation.title == "New Chat") {
        dispatch(setMessages([]));
        dispatch(setArtifacts([]));
        return;
      }

      const data = await getMessages(selectedConversation._id);
      if (cancelled) return;

      const messages = data || [];
      dispatch(setMessages(messages));
      const latestArtifactMessage = [...messages]
        .reverse()
        .find((msg) => msg.artifacts && msg.artifacts.length > 0);

      dispatch(setArtifacts(latestArtifactMessage?.artifacts || []));
    };
    getMsg();

    return () => {
      cancelled = true;
    };
  }, [selectedConversation?._id]);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Nav />
      <MessageList />
      <ChatInput />
    </div>
  );
};

export default ChatArea;
