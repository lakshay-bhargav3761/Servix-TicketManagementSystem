import { useEffect, useRef, useState } from "react";

import {
  getMessages,
  sendMessage,
} from "../api/messageApi";

import { useAuth } from "../context/AuthContext";
export default function RequestChat({

  request,

  onClose,

}) {

const { user } = useAuth();

const [messages, setMessages] = useState([]);
const [loading,setLoading]=useState(true);

const [text, setText] = useState("");

const bottomRef = useRef(null);
useEffect(() => {

loadMessages();

}, [request]);
useEffect(() => {

  if (!request) return;

  const interval = setInterval(() => {
    loadMessages(false);
  }, 3000);

  return () => clearInterval(interval);

}, [request]);
const loadMessages = async (showLoader = true) => {

  try {

    if (showLoader) {
      setLoading(true);
    }

    const response = await getMessages(request._id);

    setMessages(response.data);

  } catch (err) {

    console.error("Failed to load messages:", err);

  } finally {

    if (showLoader) {
      setLoading(false);
    }

  }

};
useEffect(() => {

bottomRef.current?.scrollIntoView({

behavior:"smooth",

});

}, [messages]);
const handleSend = async () => {

  if (!text.trim()) return;

  const message = text;

  // Clear input immediately
  setText("");

  try {

    await sendMessage({

      requestId: request._id,

      message,

    });

    await loadMessages(false);

  } catch (err) {

    console.error(err);

  }

};
return (

<div
  className="fixed inset-0 z-50 bg-black/40"
  onClick={onClose}
>

<div
  className="absolute right-0 top-0 transition-all duration-300 flex h-full w-[500px] flex-col bg-white shadow-2xl dark:bg-slate-800"
  onClick={(e) => e.stopPropagation()}
>

<div className="border-b bg-gray-50 px-6 py-5 dark:bg-slate-900">

  <div className="flex items-start justify-between">

    <div>

      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        {request.reqId}
      </h2>

      <p className="mt-1 text-sm text-gray-600 dark:text-slate-300">
        {request.title}
      </p>

      <p className="mt-1 text-xs text-gray-400">
        Service Request Conversation
      </p>

    </div>

    <button
      onClick={onClose}
      className="rounded-lg p-2 transition hover:bg-gray-200 dark:hover:bg-slate-700"
    >
      ✕
    </button>

  </div>

</div>
<div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-6 scroll-smooth dark:bg-slate-900">

{loading ? (

  <div className="flex h-full items-center justify-center text-gray-500">
    <div className="flex h-full items-center justify-center">

<div className="animate-pulse text-gray-500">

Loading conversation...

</div>

</div>
  </div>

) : messages.length === 0 ? (

  <div className="flex h-full items-center justify-center text-gray-500">
   <div className="flex h-full flex-col items-center justify-center text-center text-gray-500">

<h3 className="text-lg font-semibold">
No conversation yet
</h3>

<p className="mt-2 text-sm">
Start discussing this request here.
</p>

</div>
  </div>

) : (

  <>
    {messages.map((msg) => (

      <div
        key={msg._id}
        className={`flex ${
          msg.sender === user.id
            ? "justify-end"
            : "justify-start"
        }`}
      >
        <div
          className={`max-w-[80%] rounded-2xl border p-4 shadow-sm ${
            msg.sender === user.id
              ? "bg-brand-700 border-brand-700 text-white"
              : "bg-white border-gray-200 dark:bg-slate-800"
          }`}
        >
        <div className="mb-2 flex items-center justify-between gap-6">
<span className="flex-1 text-xs font-bold uppercase tracking-wide">
  {msg.senderName}
</span>

            <span className="ml-4 whitespace-nowrap text-[11px] opacity-70">
              {new Date(msg.createdAt).toLocaleString([], {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>

          <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">
  {msg.message}
</p>
        </div>
      </div>

    ))}

    <div ref={bottomRef}></div>
  </>

)}

</div>
<div className="flex gap-3 border-t bg-white p-5 dark:bg-slate-900">

<input

className="field flex-1 rounded-full px-5"

placeholder="Type a message..."

value={text}

onChange={(e)=>setText(e.target.value)}

onKeyDown={(e)=>{

if (e.key === "Enter" && !e.shiftKey) {
  e.preventDefault();
  handleSend();
}

}}

/>
<button
  className="btn-primary flex items-center gap-2 rounded-full px-6"
  onClick={handleSend}
  disabled={!text.trim()}
>
  Send
</button>

</div>

</div>

</div>

);
}