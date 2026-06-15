export default function Login() {
  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-light text-white mb-2 tracking-widest">yadawari</h1>
        <p className="text-neutral-500 text-sm mb-10">your private space</p>
        <a
          href="/api/auth/google"
          className="inline-flex items-center gap-3 bg-white text-neutral-900 px-6 py-3 rounded-full text-sm font-medium hover:bg-neutral-100 transition"
        >
          <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
          Continue with Google
        </a>
      </div>
    </div>
  )
}