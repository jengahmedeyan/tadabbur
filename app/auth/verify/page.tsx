export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 w-full max-w-md text-center">
        <div className="text-4xl mb-4">✉️</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Check your email</h1>
        <p className="text-gray-500">
          A sign-in link has been sent to your email address. Click the link to sign in to
          Tadabbur.
        </p>
        <p className="text-sm text-gray-400 mt-4">
          Didn&rsquo;t get it? Check your spam folder or try again.
        </p>
      </div>
    </div>
  )
}
