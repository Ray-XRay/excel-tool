import { useState } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import Dropzone from './components/Dropzone';
import { processExcelFile } from './services/excelService';
import { ProcessingStatus } from './types';
import { Download, Loader2, CheckCircle2, AlertCircle, Info } from 'lucide-react';

function App() {
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");

  const handleFileProcess = async (file: File) => {
    setStatus(ProcessingStatus.PROCESSING);
    setErrorMessage(null);
    setDownloadUrl(null);
    setFileName(`processed_${file.name}`);

    try {
      // Small delay to allow UI to update (React rendering cycle)
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const processedBlob = await processExcelFile(file);
      const url = URL.createObjectURL(processedBlob);
      
      setDownloadUrl(url);
      setStatus(ProcessingStatus.SUCCESS);
    } catch (error: any) {
      console.error(error);
      setStatus(ProcessingStatus.ERROR);
      setErrorMessage(error.message || "An unexpected error occurred while processing the file.");
    }
  };

  const handleReset = () => {
    setStatus(ProcessingStatus.IDLE);
    setErrorMessage(null);
    setDownloadUrl(null);
    setFileName("");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl mx-auto w-full text-center mb-10">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
          Excel Financial Automator
        </h1>
        <p className="text-lg text-slate-600">
          Upload your worksheet to automatically extract amounts and highlight keywords.
        </p>
      </div>

      {/* Main Card */}
      <div className="max-w-3xl mx-auto w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="p-8 sm:p-12">
          
          {/* Instructions Box */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-8 flex items-start gap-3">
            <Info className="text-blue-600 shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-blue-900 space-y-1">
              <p className="font-semibold">Requirements:</p>
              <ul className="list-disc list-inside text-blue-800/80">
                <li>Worksheet must be named <strong>"2.国内地区"</strong>.</li>
                <li>Processes numeric data in columns <strong>K-P</strong> (Rows 10-79).</li>
                <li>Applies color formatting in columns <strong>K-L</strong> (Rows 10-78).</li>
              </ul>
            </div>
          </div>

          {/* Upload Area */}
          <div className={`${status !== ProcessingStatus.IDLE && status !== ProcessingStatus.ERROR ? 'hidden' : 'block'}`}>
            <Dropzone onFileSelected={handleFileProcess} disabled={status === ProcessingStatus.PROCESSING} />
          </div>

          {/* Processing State */}
          {status === ProcessingStatus.PROCESSING && (
             <div className="flex flex-col items-center justify-center py-12">
               <Loader2 className="w-16 h-16 text-blue-600 animate-spin mb-6" />
               <h3 className="text-xl font-semibold text-slate-900">Processing Workbook...</h3>
               <p className="text-slate-500 mt-2">Analyzing cells and applying rich text formatting</p>
             </div>
          )}

          {/* Success State */}
          {status === ProcessingStatus.SUCCESS && (
            <div className="flex flex-col items-center justify-center py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Processing Complete!</h3>
              <p className="text-slate-600 mb-8 max-w-md text-center">
                Your file has been successfully modified with formula calculations and color coding.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                <a 
                  href={downloadUrl!} 
                  download={fileName}
                  className="inline-flex items-center justify-center px-8 py-3.5 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all transform active:scale-95"
                >
                  <Download className="mr-2 -ml-1 h-5 w-5" />
                  Download Result
                </a>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center justify-center px-8 py-3.5 border border-slate-200 text-base font-medium rounded-xl text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors"
                >
                  Process Another
                </button>
              </div>
            </div>
          )}

          {/* Error State */}
          {status === ProcessingStatus.ERROR && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mt-6 rounded-r-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-red-500" aria-hidden="true" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700 font-medium">
                    Error: {errorMessage}
                  </p>
                  <button 
                    onClick={handleReset}
                    className="mt-2 text-sm font-medium text-red-600 hover:text-red-500 underline"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
        
        {/* Footer inside card */}
        <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
           <span>Secure Client-Side Processing</span>
           <span>v1.0.0</span>
        </div>
      </div>
      
      {/* Vercel Speed Insights */}
      <SpeedInsights />
    </div>
  );
}

export default App;