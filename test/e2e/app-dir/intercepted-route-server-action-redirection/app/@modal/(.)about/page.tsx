import { redirect } from 'next/navigation'
import Link from 'next/link'

async function submitAction() {
  'use server'
  redirect('/contact')
}

export default function AboutModal() {
  return (
    <div
      id="about-modal"
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'white',
        border: '2px solid black',
        padding: '20px',
        zIndex: 1000,
      }}
    >
      <h2>About Modal Content</h2>
      <form action={submitAction}>
        <button id="submit-form" type="submit">
          Submit
        </button>
      </form>
      <Link href="/">Close</Link>
    </div>
  )
}
