"use client";
import Image from "next/image";
import styles from "./page.module.css";
import { useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [streamResponse, setStreamResponse] = useState("");

  const handleChat = async ()=>{
    setLoading(true);
    setResponse("");

    try {
      const res= await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });

      const data = await res.json();
      setResponse(data.response);
    } catch (error) {
      setResponse("Error : " + error.message);
    }

    setLoading(false);
  }

  const handleStreamChat = async () => {
    setStreaming(true);
    setStreamResponse("");

    try {
      const res = await fetch("/api/chat-stream",{
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      })

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while(true){
        const {done, value}=await reader.read();
        if(done) break;

        //process the value
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n")

        for(const line of lines){
          if(line.startsWith("data:")) {
            const data = JSON.parse(line.slice(6))
            setStreamResponse((prev) => prev + data.content);
          }
        }
      }
    } catch (error) {
      setResponse("Error : " + error.message);
    }

    setLoading(false);
  }
  return (
    <div className={styles.page}>
      <h1>Get started with me</h1>
      <div>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message here..."
          rows={4}
          style={{ width: "100%", marginBottom: "10px" }}
        />
      </div>
      <div>
        <button 
        style={{padding: "10px 20px",backgroundColor:"orange"}}
        onClick={handleChat}
        >
          {loading ? "Loading..." : "Chat"}
        </button>
        <button 
        style={{padding: "10px 20px", backgroundColor:"green" , margin:"10px"}}
        onClick={handleStreamChat}
        >
          {streaming ? "Streaming..." : "Stream Chat"}
        </button>
      </div>
      <div
      style={{ 
      border: "1px solid #ccc",
      padding: "10px",
      marginTop: "20px",
      whiteSpace: "pre-wrap",
      font: "28px"
      }}
      >
        {response}
      </div>
      <div
      style={{ 
      border: "1px solid #ccc",
      padding: "10px",
      marginTop: "20px",
      whiteSpace: "pre-wrap",
      font: "28px"
      }}
      >
        {streamResponse}
      </div>
    </div>
  );
}
