import { posts } from '@/lib/posts'

export default function WhateverContent() {
  return (
    <section className="spatial-page spatial-page-narrow">
      <header className="spatial-header">
        <p className="spatial-kicker">03 // workbench</p>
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
