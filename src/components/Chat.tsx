import { useEffect, useState } from "react";
// import { firestore } from '../lib/firebase';
import { firestore } from "@/lib/firebase";
import { useUser } from "@clerk/nextjs";
import {
  Timestamp,
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

interface Message {
  id: string;
  text: string;
  createdAt: Timestamp;
  userEmail: string;
  userId: string;
  userName: string;
}

const Chat = () => {
  const { user } = useUser();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const messagesRef = collection(firestore, "messages");
    const q = query(messagesRef, orderBy("createdAt"));
    const unsubscribe = onSnapshot(q, (snapshot: any) => {
      setMessages(
        snapshot.docs.map(
          (doc: any) => ({ id: doc.id, ...doc.data() } as Message)
        )
      );
    });

    return () => unsubscribe();
  }, []);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const messagesRef = collection(firestore, "messages");
    await addDoc(messagesRef, {
      text: message,
      createdAt: serverTimestamp(),
      userEmail: user?.primaryEmailAddress?.emailAddress,
      userId: user?.id,
      userName: user?.fullName || user?.username,
    });

    setMessage("");
  };

  return (
    <div className="chat-container">
      <h2>Chat Room</h2>
      <div className="chat-messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-message ${msg.userId === user?.id ? "self" : ""}`}
          >
            <strong>{msg.userName}</strong>: {msg.text}
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default Chat;
