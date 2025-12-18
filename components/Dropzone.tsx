import { useCallback, useState, type DragEvent, type ChangeEvent, type MouseEvent, type FC } from 'react';
import { UploadCloud, FileSpreadsheet, X } from 'lucide-react';

interface DropzoneProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

const Dropzone: FC<DropzoneProps> = ({ onFileSelected, disabled }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const handleDrag = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.xlsx')) {
        setSelectedFileName(file.name);
        onFileSelected(file);
      } else {
        alert("Please upload a valid .xlsx file");
      }
    }
  }, [onFileSelected, disabled]);

  const handleChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (disabled) return;
    if (e.target.files && e.target.files[0]) {
       const file = e.target.files[0];
       setSelectedFileName(file.name);
       onFileSelected(file);
    }
  }, [onFileSelected, disabled]);

  const clearFile = (e: MouseEvent) => {
    e.stopPropagation();
    setSelectedFileName(null);
    // Reset the input value by finding the input element if needed, 
    // but since we passed the file up, we just clear visual state here.
    // In a full form we might need a ref to the input.
  };

  return (
    <div className="w-full max-w-xl mx-auto mb-8">
      <div
        className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl transition-all duration-300 ease-in-out cursor-pointer
        ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && document.getElementById('file-upload')?.click()}
      >
        <input
          id="file-upload"
          type="file"
          className="hidden"
          accept=".xlsx"
          onChange={handleChange}
          disabled={disabled}
        />

        {selectedFileName ? (
          <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
             <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                <FileSpreadsheet size={32} />
             </div>
             <p className="text-lg font-medium text-slate-700 max-w-xs truncate px-4">{selectedFileName}</p>
             <p className="text-sm text-slate-500 mt-1">Ready to process</p>
             {!disabled && (
               <button 
                onClick={clearFile}
                className="absolute top-4 right-4 p-1 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
               >
                 <X size={20} />
               </button>
             )}
          </div>
        ) : (
          <div className="flex flex-col items-center text-center p-6">
            <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-4 shadow-sm">
              <UploadCloud size={32} />
            </div>
            <p className="text-lg font-semibold text-slate-700">Click to upload or drag and drop</p>
            <p className="text-sm text-slate-500 mt-2">Excel files (.xlsx) only</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dropzone;