import { posts } from '@/lib/posts'

export default function WhateverContent() {
  return (
    <section className="sheet">
      <header className="page-heading">
        <h1>build notes</h1>
        <p>From the workbench of chaddytwiceover.</p>
      </header>
      <div className="notes-list">
        {posts.map(post => (
          <article className="note" key={post.id}>
            <time dateTime={post.date}>{post.date}</time>
            <h2>{post.title}</h2>
            <p>{post.content}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
