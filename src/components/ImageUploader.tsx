import React, { useState, useRef } from 'react';
import { api } from '../services/api';
import { Upload, FileImage, X, CheckCircle, AlertTriangle, Settings } from 'lucide-react';

interface ImageUploaderProps {
  onUploadSuccess: () => void;
}

interface UploadItem {
  file: File;
  source: 'local' | 'gdrive';
}

const GoogleDriveIcon = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 87.3 78" fill="currentColor">
    <path d="M6.2 19.7L19.7 0h47.8L54 19.7H6.2z" fill="#FFC107" />
    <path d="M0 68.3L13.5 44.5h54.1L81.1 68.3H0z" fill="#4CAF50" />
    <path d="M19.7 0L48.1 49.3L61.6 73.1L33.2 23.8L19.7 0z" fill="#2196F3" />
  </svg>
);

const loadScript = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.body.appendChild(script);
  });
};

const ImageUploader: React.FC<ImageUploaderProps> = ({ onUploadSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<UploadItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Tab layout state
  const [uploadSource, setUploadSource] = useState<'local' | 'gdrive'>('local');

  // Google Drive integration states
  const [showSettings, setShowSettings] = useState(false);
  const [clientId, setClientId] = useState(() => localStorage.getItem('gdrive_client_id') || '');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gdrive_api_key') || '');
  const [loadingDrive, setLoadingDrive] = useState(false);
  const [fetchingProgress, setFetchingProgress] = useState<{ current: number; total: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle drag hover states
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  // Validate file types (.jpg, .jpeg)
  const validateAndAddFiles = (files: FileList) => {
    const validFiles: File[] = [];
    const invalidNames: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      if (ext === '.jpg' || ext === '.jpeg') {
        validFiles.push(file);
      } else {
        invalidNames.push(file.name);
      }
    }

    if (invalidNames.length > 0) {
      setStatusMsg({
        type: 'error',
        text: `Skipped ${invalidNames.length} invalid file(s). Only .jpg and .jpeg are allowed.`,
      });
    }

    setSelectedFiles((prev) => [
      ...prev,
      ...validFiles.map((f) => ({ file: f, source: 'local' as const })),
    ]);
  };

  // Drop files handler
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndAddFiles(e.dataTransfer.files);
    }
  };

  // File selection change handler
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      validateAndAddFiles(e.target.files);
    }
  };

  // Remove selected file from list
  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    if (selectedFiles.length <= 1) {
      setStatusMsg(null);
    }
  };

  // Trigger file browser click
  const triggerFileBrowser = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Handle picking from Google Drive
  const handleGoogleDrivePick = async () => {
    const activeClientId = clientId.trim() || (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) || '';
    const activeApiKey = apiKey.trim() || (import.meta.env.VITE_GOOGLE_API_KEY as string) || '';

    if (!activeClientId || !activeApiKey) {
      setShowSettings(true);
      setStatusMsg({
        type: 'error',
        text: 'Please configure your Google Client ID and API Key to access Google Drive.',
      });
      return;
    }

    setLoadingDrive(true);
    setStatusMsg(null);

    try {
      await loadScript('https://apis.google.com/js/api.js');
      await loadScript('https://accounts.google.com/gsi/client');

      const gapi = (window as any).gapi;
      const google = (window as any).google;

      await new Promise<void>((resolve, reject) => {
        gapi.load('client:picker', {
          callback: () => resolve(),
          onerror: (err: any) => reject(new Error('Failed to load GAPI client/picker: ' + err))
        });
      });

      const tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: activeClientId,
        scope: 'https://www.googleapis.com/auth/drive.readonly',
        callback: async (tokenResponse: any) => {
          if (tokenResponse.error) {
            setLoadingDrive(false);
            console.error('GIS authentication error:', tokenResponse);
            setStatusMsg({
              type: 'error',
              text: 'Google Drive authorization failed: ' + tokenResponse.error,
            });
            return;
          }

          const accessToken = tokenResponse.access_token;
          
          const view = new google.picker.DocsView(google.picker.ViewId.DOCS)
            .setMimeTypes('image/jpeg,image/jpg,application/vnd.google-apps.folder')
            .setSelectFolderEnabled(false)
            .setIncludeFolders(true)
            .setParent('root');

          const picker = new google.picker.PickerBuilder()
            .enableFeature(google.picker.Feature.MULTISELECT_ENABLED)
            .enableFeature(google.picker.Feature.SUPPORT_DRIVES)
            .setDeveloperKey(activeApiKey)
            .setAppId(activeClientId.split('-')[0])
            .setOAuthToken(accessToken)
            .addView(view)
            .setCallback(async (data: any) => {
              if (data.action === google.picker.Action.PICKED) {
                const docs = data.docs;
                if (docs && docs.length > 0) {
                  setFetchingProgress({ current: 0, total: docs.length });
                  setStatusMsg(null);

                  const fetchedItems: UploadItem[] = [];
                  let fetchErrors = 0;
                  let lastErrorMsg = '';

                  for (let i = 0; i < docs.length; i++) {
                    const doc = docs[i];
                    try {
                      const downloadUrl = `https://www.googleapis.com/drive/v3/files/${doc.id}?alt=media&key=${activeApiKey}`;
                      
                      const fileResponse = await fetch(downloadUrl, {
                        headers: { Authorization: `Bearer ${accessToken}` },
                      });

                      if (!fileResponse.ok) {
                        let errorDetails = '';
                        try {
                          const errJson = await fileResponse.json();
                          errorDetails = errJson.error?.message || JSON.stringify(errJson);
                        } catch {
                          errorDetails = await fileResponse.text() || fileResponse.statusText;
                        }
                        throw new Error(errorDetails);
                      }

                      const blob = await fileResponse.blob();
                      const fileObject = new File([blob], doc.name, {
                        type: doc.mimeType || 'image/jpeg',
                      });
                      fetchedItems.push({ file: fileObject, source: 'gdrive' });
                    } catch (fetchErr: any) {
                      console.error(`Error downloading file ${doc.name}:`, fetchErr);
                      lastErrorMsg = fetchErr.message || String(fetchErr);
                      fetchErrors++;
                    } finally {
                      setFetchingProgress((prev) =>
                        prev ? { ...prev, current: i + 1 } : null
                      );
                    }
                  }

                  setFetchingProgress(null);

                  if (fetchedItems.length > 0) {
                    setSelectedFiles((prev) => [...prev, ...fetchedItems]);
                    setStatusMsg({
                      type: 'success',
                      text: `Loaded ${fetchedItems.length} files from Google Drive! Ready for processing.`,
                    });
                  }

                  if (fetchErrors > 0) {
                    setStatusMsg({
                      type: 'error',
                      text: `Failed to download ${fetchErrors} file(s) from Google Drive. Details: ${lastErrorMsg}`,
                    });
                  }
                }
                setLoadingDrive(false);
              } else if (data.action === google.picker.Action.CANCEL) {
                setLoadingDrive(false);
              }
            })
            .build();

          picker.setVisible(true);
        },
      });

      tokenClient.requestAccessToken({ prompt: '' });
    } catch (err: any) {
      console.error('Google Drive loader error:', err);
      setStatusMsg({
        type: 'error',
        text: 'Failed to initialize Google Drive integration: ' + err.message,
      });
      setLoadingDrive(false);
    }
  };

  // Send multipart/form-data upload request and trigger processing
  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setUploadProgress(10);
    setStatusMsg(null);

    const formData = new FormData();
    selectedFiles.forEach((item) => {
      formData.append('files', item.file);
    });

    try {
      const uploadRes = await api.post('/coconut/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percent > 100 ? 100 : percent);
          }
        },
      });

      const resData = uploadRes.data;
      setUploadProgress(100);

      // If all files were duplicates and skipped
      if (resData?.status === 'warning') {
        setStatusMsg({
          type: 'error',
          text: resData.message || 'All selected images have already been uploaded and were skipped.',
        });
        setSelectedFiles([]);
        onUploadSuccess();
        return;
      }

      setStatusMsg({
        type: 'success',
        text: resData.message || `Upload complete! Initializing AI model detection...`,
      });

      await api.post('/coconut/start_processing');

      setStatusMsg({
        type: 'success',
        text: resData.message 
          ? `${resData.message} AI model detection started successfully!`
          : `Upload & Process started successfully! Neural network is now mapping trees and coconuts.`,
      });
      setSelectedFiles([]);
      onUploadSuccess();
    } catch (error: any) {
      console.error('Upload and process failed:', error);
      setStatusMsg({
        type: 'error',
        text: error.response?.data?.detail || 'Upload & Process failed. Check connection to backend.',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-700/30 flex flex-col space-y-4 shadow-xl">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-sm font-bold tracking-wide text-slate-800 dark:text-slate-200">Drone Batch Uploader</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Upload raw aerial footage for neural network analysis</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100/80 dark:bg-slate-900/60 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => setUploadSource('local')}
          className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
            uploadSource === 'local'
              ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm border border-slate-200/30 dark:border-slate-700/30'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          Local Files
        </button>
        <button
          type="button"
          onClick={() => setUploadSource('gdrive')}
          className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 ${
            uploadSource === 'gdrive'
              ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 shadow-sm border border-slate-200/30 dark:border-slate-700/30'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <GoogleDriveIcon />
          <span>Google Drive</span>
        </button>
      </div>

      {/* Tab Contents */}
      {uploadSource === 'local' ? (
        /* Drag & Drop Area */
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerFileBrowser}
          className={`relative rounded-xl border-2 border-dashed py-7 px-4 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 min-h-[170px] ${
            dragActive
              ? 'border-cyan-500 bg-cyan-50 dark:border-cyan-400 dark:bg-cyan-950/20 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
              : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700/60 dark:hover:border-slate-500 dark:hover:bg-slate-900/20'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg"
            onChange={handleChange}
            className="hidden"
          />

          <div className="p-3 bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-full text-slate-400 dark:text-slate-500 mb-3 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
            <Upload className="h-6 w-6 animate-pulse" />
          </div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 text-center">
            Drag & drop drone photos, or <span className="text-cyan-600 dark:text-cyan-400 underline">browse</span>
          </p>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Supports batch .JPG or .JPEG images</span>
        </div>
      ) : (
        /* Google Drive panel */
        <div className="relative rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700/60 py-6 px-4 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-900/10 min-h-[170px]">
          <div className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full mb-2.5 shadow-md flex items-center justify-center">
            <GoogleDriveIcon />
          </div>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 text-center">
            Import images from Google Cloud
          </p>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 mb-4 text-center max-w-[210px] leading-normal">
            Authenticate and choose raw files directly from your Google Drive
          </span>
          <div className="flex gap-2 w-full max-w-[240px]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleGoogleDrivePick();
              }}
              disabled={loadingDrive || uploading}
              className="flex-1 py-2 px-3 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white font-bold rounded-xl text-xs transition-all duration-300 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-md"
            >
              {loadingDrive ? (
                <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>Connect Drive</span>
              )}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowSettings(true);
              }}
              className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center"
              title="Configure Settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Google Drive fetching progress indicator */}
      {fetchingProgress && (
        <div className="p-4 bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 animate-pulse">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <div className="h-3 w-3 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin shrink-0"></div>
              Importing Cloud Media...
            </span>
            <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold">
              {fetchingProgress.current} / {fetchingProgress.total} Files
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-cyan-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${(fetchingProgress.current / fetchingProgress.total) * 100}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-500 text-center italic">
            Downloading binary streams from Google Drive into local memory...
          </p>
        </div>
      )}

      {/* Feedback Alert Status */}
      {statusMsg && (
        <div
          className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs leading-relaxed animate-fade-in ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-500/20 dark:text-emerald-300'
              : 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-500/20 dark:text-rose-300'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle className="h-4.5 w-4.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="h-4.5 w-4.5 text-rose-500 dark:text-rose-400 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Selected File List */}
      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Selected files ({selectedFiles.length}):</span>
            <button
              onClick={() => setSelectedFiles([])}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 text-[10px] uppercase font-bold tracking-wider"
            >
              Clear All
            </button>
          </div>
          <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1.5">
            {selectedFiles.map((item, idx) => {
              const file = item.file;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 text-xs text-slate-700 dark:text-slate-300"
                >
                  <div className="flex items-center gap-2 truncate">
                    {item.source === 'gdrive' ? (
                      <GoogleDriveIcon />
                    ) : (
                      <FileImage className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    )}
                    <span className="truncate">{file.name}</span>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 shrink-0">
                      ({(file.size / 1024).toFixed(0)} KB)
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(idx);
                    }}
                    className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 p-0.5 rounded"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Upload Action Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              uploadFiles();
            }}
            disabled={uploading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 dark:from-cyan-500 dark:to-sky-500 dark:hover:from-cyan-400 dark:hover:to-sky-400 text-white dark:text-slate-950 text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10 flex justify-center items-center gap-2 disabled:opacity-50"
          >
            {uploading ? (
              <>
                <div className="h-3.5 w-3.5 border-2 border-white dark:border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                <span>{uploadProgress < 100 ? `Uploading ${uploadProgress}%` : 'Triggering AI...'}</span>
              </>
            ) : (
              <span>Upload & Process</span>
            )}
          </button>
        </div>
      )}

      {/* Progress slider bar */}
      {uploading && (
        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1 overflow-hidden">
          <div
            className="bg-cyan-600 dark:bg-cyan-400 h-full rounded-full transition-all duration-300"
            style={{ width: `${uploadProgress}%` }}
          ></div>
        </div>
      )}

      {/* Settings Modal overlay */}
      {showSettings && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="glass-panel max-w-md w-full p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl bg-white dark:bg-slate-950 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Settings className="h-4.5 w-4.5 text-cyan-500 animate-spin" style={{ animationDuration: '6s' }} />
                Google Picker Credentials
              </h4>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <p className="text-slate-500 dark:text-slate-400 leading-normal">
                To access Google Drive directly from the browser, provide a Google Developer API Key and OAuth Client ID. These are saved locally in your browser.
              </p>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">OAuth Client ID</label>
                <input
                  type="text"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="xxxxxx-xxxxxxxx.apps.googleusercontent.com"
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono text-[10px] focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">API Key (Developer Key)</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono text-[10px] focus:ring-1 focus:ring-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.setItem('gdrive_client_id', clientId.trim());
                  localStorage.setItem('gdrive_api_key', apiKey.trim());
                  setShowSettings(false);
                  setStatusMsg({
                    type: 'success',
                    text: 'Google Picker credentials saved successfully!',
                  });
                }}
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white font-bold rounded-xl shadow-md transition-all duration-300 active:scale-95"
              >
                Save Keys
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
