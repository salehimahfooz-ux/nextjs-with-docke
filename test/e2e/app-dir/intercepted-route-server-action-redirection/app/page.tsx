import Link from 'next/link'

export default function HomePage() {
  return (
    <div id="home-page">
      <h1>Home Page</h1>
      <Link id="open-about" href="/about">
        Open About
      </Link>
    </div>
  )
}
