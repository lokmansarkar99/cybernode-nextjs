"use client"

import Navbar from "@/components/navbar";


export default function AboutPage() {
  return (
    
<div>
<Navbar />

    <div className="max-w-3xl mx-auto p-6">

      
      <h1 className="text-4xl font-bold mb-6 text-center">About This Blog</h1>
      <p className="text-lg mb-4">
        Welcome to <span className="font-semibold">My Blog</span>!   
        This is a place where ideas, stories, and knowledge come together.  
        The goal of this blog is to share insights about technology, programming, and personal growth.
      </p>

      <p className="text-lg mb-4">
        Whether you are a developer, student, or just curious about the world of tech,  
        you’ll find valuable content here ranging from tutorials, project breakdowns,  
        to personal experiences in the coding journey.
      </p>

      <p className="text-lg mb-4">
        This blog is built using <span className="font-semibold">Next.js + MongoDB</span>,  
        ensuring speed, scalability, and a smooth experience.  
        We believe in **learning by sharing**, and that’s exactly what this platform is for.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-4">📌 Our Mission</h2>
      <p className="text-lg mb-4">
        To make learning simple, accessible, and enjoyable for everyone.  
        Knowledge grows when it’s shared — and this blog is our way of contributing back to the community.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-4">👨‍💻 About the Author</h2>
      <p className="text-lg mb-4">
        Hi, I’m <span className="font-semibold">Lokman</span>, a passionate developer and lifelong learner.  
        I enjoy building web applications, exploring new technologies, and helping others grow in their coding journey.
      </p>
    </div>

</div>
  )
}
