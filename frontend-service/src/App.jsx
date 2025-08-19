import UploadForm from "./components/UploadForm";

function App() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-6">JPEG Image Compressor</h1>
      <UploadForm />
    </div>
  )
}

export default App
