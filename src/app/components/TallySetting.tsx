import React from "react";
import { useState, useEffect } from 'react';
import { Upload, X, FileText, FileSpreadsheet, FileJson, Check, Eye, Database, Plus, Loader2, AlertTriangle, RefreshCw, Trash2, Edit3, Wand2, Type, Filter, Calendar, RotateCcw, History, ArrowLeft, Table, Save } from 'lucide-react';

type FileType = 'csv' | 'excel' | 'json';

interface UploadedDataset {
  id: string;
  name: string;
  type: FileType;
  uploadDate: Date;
  rows: number;
  columns: number;
  size: number;
  previewData?: any[];
  fullData?: any[];
  columnHeaders?: string[];
  file?: string;
}

interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

export default function TallySetting() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFileType, setSelectedFileType] = useState<FileType | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedDatasets, setUploadedDatasets] = useState<UploadedDataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<UploadedDataset | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [loadingDatasets, setLoadingDatasets] = useState(false);

  // New states for dataset upload modal
  const [showDatasetModal, setShowDatasetModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedUploadType, setSelectedUploadType] = useState<FileType | null>(null);

  // Toast notification state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [toastCounter, setToastCounter] = useState(0);

  // Edit panel state
  const [isEditPanelOpen, setIsEditPanelOpen] = useState(false);
  const [selectedTransformation, setSelectedTransformation] = useState<string | null>(null);

  // Rename column form state
  const [renameOldColumn, setRenameOldColumn] = useState<string>('');
  const [renameNewColumn, setRenameNewColumn] = useState<string>('');
  const [isRenamingColumn, setIsRenamingColumn] = useState(false);

  // Type cast form state
  const [typeCastColumn, setTypeCastColumn] = useState<string>('');
  const [typeCastNewType, setTypeCastNewType] = useState<string>('');
  const [isTypeCasting, setIsTypeCasting] = useState(false);



  // Undo state
  const [isUndoing, setIsUndoing] = useState(false);

  // Reset state
  const [isResetting, setIsResetting] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  // History state
  interface HistoryItem {
    track_id: string;
    note: string;
  }
  const [historyData, setHistoryData] = useState<HistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Database tables state
  const [databaseTables, setDatabaseTables] = useState<string[]>([]);
  const [showTablesDropdown, setShowTablesDropdown] = useState(false);
  const [loadingTables, setLoadingTables] = useState(false);
  const [tablesDropdownPosition, setTablesDropdownPosition] = useState({ top: 0, left: 0 });
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [datasetToDelete, setDatasetToDelete] = useState<UploadedDataset | null>(null);
  const [hasTransformations, setHasTransformations] = useState(false);

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL; 
    
    const EXCEL_API_KEY = process.env.NEXT_PUBLIC_API_KEY || ''; 


  // Add these states with your other state declarations
  const [selectedColumns, setSelectedColumns] = useState<Set<string>>(new Set());
  const [isSelectingColumns, setIsSelectingColumns] = useState(false);

  // Toggle column selection
  const toggleColumnSelection = (columnName: string) => {
    setSelectedColumns(prev => {
      const newSet = new Set(prev);
      if (newSet.has(columnName)) {
        newSet.delete(columnName);
      } else {
        newSet.add(columnName);
      }
      return newSet;
    });
  };

  // Select all columns
  const selectAllColumns = () => {
    if (!selectedDataset) return;
    const allColumns = new Set(getColumnHeaders(selectedDataset));
    setSelectedColumns(allColumns);
  };

  // Deselect all columns
  const deselectAllColumns = () => {
    setSelectedColumns(new Set());
  };

  // Check if all columns are selected
  const areAllColumnsSelected = () => {
    if (!selectedDataset) return false;
    const allColumns = getColumnHeaders(selectedDataset);
    return allColumns.length > 0 && selectedColumns.size === allColumns.length;
  };

  // Toggle select all
  const toggleSelectAll = () => {
    if (areAllColumnsSelected()) {
      deselectAllColumns();
    } else {
      selectAllColumns();
    }
  };

  // Toast notification functions
  const showToast = (type: 'success' | 'error' | 'info' | 'warning', message: string) => {
    const id = toastCounter;
    setToastCounter(prev => prev + 1);
    setToasts(prev => [...prev, { id, type, message }]);

    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const getToastColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      case 'info': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getToastIcon = (type: string) => {
    switch (type) {
      case 'success': return <Check className="h-5 w-5" />;
      case 'error': return <X className="h-5 w-5" />;
      case 'warning': return <AlertTriangle className="h-5 w-5" />;
      case 'info': return <AlertTriangle className="h-5 w-5" />;
      default: return <Check className="h-5 w-5" />;
    }
  };

  // Load datasets from API on component mount
  useEffect(() => {
    fetchDatasetsFromAPI();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showTablesDropdown && !target.closest('.tables-dropdown-container')) {
        setShowTablesDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showTablesDropdown]);

  // Helper function to determine file type from filename
  const getFileTypeFromName = (filename: string): FileType => {
    const ext = filename.toLowerCase().split('.').pop();
    if (ext === 'xlsx' || ext === 'xls') return 'excel';
    if (ext === 'json') return 'json';
    return 'csv';
  };

  // Fetch database tables
  const fetchDatabaseTables = async (event: React.MouseEvent<HTMLButtonElement>) => {
    const buttonRect = event.currentTarget.getBoundingClientRect();
    setTablesDropdownPosition({
      top: buttonRect.bottom + 8,
      left: buttonRect.left
    });

    setLoadingTables(true);
    setShowTablesDropdown(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/tables/?schema=public', {
        method: 'GET',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });

      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }

      const data = await response.json();
      const tables = data.tables || [];

      setDatabaseTables(tables);
      showToast('success', `Loaded ${tables.length} tables from database`);

    } catch (error) {
      console.error('❌ Error fetching tables:', error);
      showToast('error', 'Failed to load database tables');
      setShowTablesDropdown(false);
    } finally {
      setLoadingTables(false);
    }
  };

  // View table data
  const viewTableData = async (tableName: string) => {
    setShowTablesDropdown(false);

    const tableDataset: UploadedDataset = {
      id: `table-${tableName}-${Date.now()}`,
      name: tableName,
      type: 'csv',
      uploadDate: new Date(),
      rows: 0,
      columns: 0,
      size: 0,
      previewData: [],
      fullData: [],
      columnHeaders: [],
      file: tableName
    };

    await openTableViewer(tableDataset);
  };

  // Open table viewer
  const openTableViewer = async (dataset: UploadedDataset) => {
    console.log('👁️ Opening table viewer for:', dataset.name);

    try {
      setIsViewerOpen(true);
      setSelectedDataset({ ...dataset, fullData: [] });

      const apiUrl = `http://127.0.0.1:8000/load-table/?table_name=${encodeURIComponent(dataset.name)}&schema=public`;

      console.log('🔍 Fetching table from:', apiUrl);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });

      if (response.ok) {
        const fullDataResponse = await response.json();
        console.log('📊 Table data loaded:', fullDataResponse);

        const fullData = fullDataResponse.preview || fullDataResponse.data || [];
        const columnHeaders = fullDataResponse.columns || [];
        const rows = fullDataResponse.rows || fullData.length;
        const columns = columnHeaders.length;

        const updatedDataset = {
          ...dataset,
          fullData: fullData,
          rows: rows,
          columns: columns,
          columnHeaders: columnHeaders
        };

        setSelectedDataset(updatedDataset);
        showToast('success', `Table loaded: ${rows} rows × ${columns} columns`);
      } else {
        const errorText = await response.text();
        showToast('error', `Failed to load table: ${errorText}`);
        setIsViewerOpen(false);
      }
    } catch (error) {
      console.error('❌ Error fetching table:', error);
      showToast('error', 'Failed to load table data');
      setIsViewerOpen(false);
    }
  };

  // Fetch all datasets from API
  const fetchDatasetsFromAPI = async () => {
    setLoadingDatasets(true);
    console.log('📥 Fetching datasets from API...');

    try {
      const response = await fetch('http://127.0.0.1:8000/list-uploads/', {
        method: 'GET',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });

      console.log('API Response status:', response.status);

      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }

      const apiData = await response.json();
      console.log('📦 API Response:', apiData);

      let datasetsFromAPI: UploadedDataset[] = [];

      const fileNames = apiData.files || [];

      if (Array.isArray(fileNames)) {
        datasetsFromAPI = fileNames.map((filename: string, index: number) => {
          const fileType = getFileTypeFromName(filename);

          return {
            id: `dataset-${index}-${Date.now()}`,
            name: filename,
            type: fileType,
            uploadDate: new Date(),
            rows: 0,
            columns: 0,
            size: 0,
            previewData: [],
            fullData: [],
            columnHeaders: [],
            file: filename
          };
        });

        console.log(`✅ Loaded ${datasetsFromAPI.length} datasets from API`);
      }

      setUploadedDatasets(datasetsFromAPI);

    } catch (error) {
      console.error('❌ Error fetching datasets:', error);
      showToast('error', `Failed to load datasets: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setUploadedDatasets([]);
    } finally {
      setLoadingDatasets(false);
    }
  };

  const openFileTypeModal = () => {
    setShowDatasetModal(true);
    setSelectedUploadType(null);
    setSelectedFile(null);
  };

  const selectUploadType = (fileType: FileType) => {
    setSelectedUploadType(fileType);
  };

  const closeDatasetModal = () => {
    setShowDatasetModal(false);
    setSelectedUploadType(null);
    setSelectedFile(null);
  };

  const openModal = (fileType: FileType) => {
    setSelectedFileType(fileType);
    setIsModalOpen(true);
    setUploadedFile(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedFileType(null);
    setUploadedFile(null);
    setIsDragging(false);
    setIsUploading(false);
  };

  // Open viewer and fetch full dataset data
  const openViewer = async (dataset: UploadedDataset) => {
    console.log('👁️ Opening viewer for:', dataset.name);

    try {
      setIsViewerOpen(true);
      setSelectedDataset({ ...dataset, fullData: [] });

      const encodedFilename = encodeURIComponent(dataset.name);
      const apiUrl = `http://127.0.0.1:8000/view-data/?file_name=${encodedFilename}`;

      console.log('🔍 Fetching from:', apiUrl);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });

      if (response.ok) {
        const fullDataResponse = await response.json();
        console.log('📊 Full data loaded:', fullDataResponse);

        const fullData = fullDataResponse.data || [];
        const columnHeaders = fullDataResponse.columns || [];
        const rows = fullDataResponse.rows || fullData.length;
        const columns = columnHeaders.length;

        const updatedDataset = {
          ...dataset,
          fullData: fullData,
          rows: rows,
          columns: columns,
          columnHeaders: columnHeaders
        };

        setSelectedDataset(updatedDataset);
        showToast('success', `Dataset loaded: ${rows} rows × ${columns} columns`);
        console.log('✅ Dataset viewer ready with', rows, 'rows and', columns, 'columns');

        // Check if dataset has transformation history
        await checkTransformationHistory(dataset.name); // Add this line
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to fetch full dataset:', response.status, errorText);
        showToast('error', `Failed to load dataset: ${errorText}`);
        setIsViewerOpen(false);
      }
    } catch (error) {
      console.error('❌ Error fetching full dataset:', error);
      showToast('error', 'Failed to load dataset. Please check your connection.');
      setIsViewerOpen(false);
    }
  };

  // Add this helper function
  const checkTransformationHistory = async (fileName: string) => {
    try {
      const apiUrl = `http://127.0.0.1:8000/history/?file_name=${encodeURIComponent(fileName)}`;
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });

      if (response.ok) {
        const result = await response.json();
        const history = result.history || [];
        setHasTransformations(history.length > 0);
      }
    } catch (error) {
      console.error('Error checking transformation history:', error);
    }
  };

  const closeViewer = () => {
    setSelectedDataset(null);
    setIsViewerOpen(false);
    setIsEditPanelOpen(false);
    setSelectedTransformation(null);
    setRenameOldColumn('');
    setRenameNewColumn('');
    setTypeCastColumn('');
    setTypeCastNewType('');
    setHistoryData([]);
    setHasTransformations(false); // Add this line
  };

  const toggleEditPanel = () => {
    setIsEditPanelOpen(!isEditPanelOpen);
    setSelectedTransformation(null);
    setRenameOldColumn('');
    setRenameNewColumn('');
    setTypeCastColumn('');
    setTypeCastNewType('');
    setHistoryData([]);
  };

  const handleTransformationSelect = (transformation: string) => {
    setSelectedTransformation(transformation);
    // Reset form fields when selecting a new transformation
    setRenameOldColumn('');
    setRenameNewColumn('');
    setTypeCastColumn('');
    setTypeCastNewType('');
    setHistoryData([]);

    // Auto-fetch history when Get History is selected
    if (transformation === 'get_history') {
      fetchHistory();
    }

    showToast('info', `Selected: ${transformation.replace(/_/g, ' ').toUpperCase()}`);
  };

  // Handle rename column submission
  const handleRenameColumn = async () => {
    if (!selectedDataset || !renameOldColumn || !renameNewColumn) {
      showToast('warning', 'Please select a column and enter a new name');
      return;
    }

    if (renameOldColumn === renameNewColumn) {
      showToast('warning', 'New column name must be different from the old one');
      return;
    }

    setIsRenamingColumn(true);
    console.log('🔄 Renaming column:', { file: selectedDataset.name, old: renameOldColumn, new: renameNewColumn });

    try {
      const apiUrl = `http://127.0.0.1:8000/rename-column/?file_name=${encodeURIComponent(selectedDataset.name)}&old_column=${encodeURIComponent(renameOldColumn)}&new_column=${encodeURIComponent(renameNewColumn)}`;

      // Try different methods in order: PUT, GET, PATCH
      let response;
      let successMethod = '';

      // Try PUT first (RESTful standard for updates)
      response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });
      successMethod = 'PUT';

      if (response.status === 405) {
        // If PUT fails with Method Not Allowed, try GET
        console.log('⚠️ PUT not allowed, trying GET method...');
        response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'GET';
      }

      if (response.status === 405) {
        // If GET fails, try PATCH
        console.log('⚠️ GET not allowed, trying PATCH method...');
        response = await fetch(apiUrl, {
          method: 'PATCH',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'PATCH';
      }

      if (response.ok) {
        const result = await response.json();
        console.log(`✅ Column renamed successfully using ${successMethod}:`, result);

        showToast('success', `Column renamed: '${renameOldColumn}' → '${renameNewColumn}'`);
        setHasTransformations(true);
        // Refresh the dataset to show updated column names
        await refreshCurrentDataset();

        // Reset form
        setRenameOldColumn('');
        setRenameNewColumn('');
      } else {
        const errorText = await response.text();
        console.error('❌ Rename failed:', errorText);
        showToast('error', `Failed to rename column: ${errorText}`);
      }
    } catch (error) {
      console.error('❌ Error renaming column:', error);
      showToast('error', 'Failed to rename column. Please check your connection.');
    } finally {
      setIsRenamingColumn(false);
    }
  };

  // Handle type cast submission
  const handleTypeCast = async () => {
    if (!selectedDataset || !typeCastColumn || !typeCastNewType) {
      showToast('warning', 'Please select a column and data type');
      return;
    }

    setIsTypeCasting(true);
    console.log('🔄 Type casting column:', { file: selectedDataset.name, column: typeCastColumn, newType: typeCastNewType });

    try {
      const apiUrl = `http://127.0.0.1:8000/type-cast/?file_name=${encodeURIComponent(selectedDataset.name)}&column_name=${encodeURIComponent(typeCastColumn)}&new_type=${encodeURIComponent(typeCastNewType)}`;

      // Try different methods in order: PUT, GET, PATCH, POST
      let response;
      let successMethod = '';

      // Try PUT first
      response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });
      successMethod = 'PUT';

      if (response.status === 405) {
        console.log('⚠️ PUT not allowed, trying GET method...');
        response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'GET';
      }

      if (response.status === 405) {
        console.log('⚠️ GET not allowed, trying PATCH method...');
        response = await fetch(apiUrl, {
          method: 'PATCH',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'PATCH';
      }

      if (response.status === 405) {
        console.log('⚠️ PATCH not allowed, trying POST method...');
        response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'POST';
      }

      if (response.ok) {
        const result = await response.json();
        console.log(`✅ Column type cast successfully using ${successMethod}:`, result);

        showToast('success', `Column '${typeCastColumn}' converted to ${typeCastNewType}`);
        setHasTransformations(true);
        // Refresh the dataset to show updated data
        await refreshCurrentDataset();

        // Reset form
        setTypeCastColumn('');
        setTypeCastNewType('');
      } else {
        const errorText = await response.text();
        console.error('❌ Type cast failed:', errorText);
        showToast('error', `Failed to convert column: ${errorText}`);
      }
    } catch (error) {
      console.error('❌ Error type casting column:', error);
      showToast('error', 'Failed to convert column. Please check your connection.');
    } finally {
      setIsTypeCasting(false);
    }
  };

  // Fetch history of transformations
  const fetchHistory = async () => {
    if (!selectedDataset) return;

    setIsLoadingHistory(true);
    console.log('📜 Fetching history for:', selectedDataset.name);

    try {
      const apiUrl = `http://127.0.0.1:8000/history/?file_name=${encodeURIComponent(selectedDataset.name)}`;

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ History loaded:', result);

        const history = result.history || [];
        setHistoryData(history);
        setHasTransformations(history.length > 0); // Add this line

        if (history.length === 0) {
          showToast('info', 'No transformation history found for this dataset');
        } else {
          showToast('success', `Loaded ${history.length} transformation(s)`);
        }
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to fetch history:', errorText);
        showToast('error', `Failed to load history: ${errorText}`);
        setHistoryData([]);
        setHasTransformations(false); // Add this line
      }
    } catch (error) {
      console.error('❌ Error fetching history:', error);
      showToast('error', 'Failed to load history. Please check your connection.');
      setHistoryData([]);
      setHasTransformations(false); // Add this line
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Handle undo latest transformation
  const handleUndo = async () => {
    if (!selectedDataset) return;

    setIsUndoing(true);
    console.log('⏪ Undoing latest transformation for:', selectedDataset.name);

    try {
      const apiUrl = `http://127.0.0.1:8000/undo-latest/?file_name=${encodeURIComponent(selectedDataset.name)}`;

      // Try different methods in order: POST, PUT, PATCH, DELETE, GET
      let response;
      let successMethod = '';

      // Try POST first
      response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });
      successMethod = 'POST';

      if (response.status === 405) {
        console.log('⚠️ POST not allowed, trying PUT method...');
        response = await fetch(apiUrl, {
          method: 'PUT',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'PUT';
      }

      if (response.status === 405) {
        console.log('⚠️ PUT not allowed, trying PATCH method...');
        response = await fetch(apiUrl, {
          method: 'PATCH',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'PATCH';
      }

      if (response.status === 405) {
        console.log('⚠️ PATCH not allowed, trying DELETE method...');
        response = await fetch(apiUrl, {
          method: 'DELETE',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'DELETE';
      }

      if (response.status === 405) {
        console.log('⚠️ DELETE not allowed, trying GET method...');
        response = await fetch(apiUrl, {
          method: 'GET',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'GET';
      }

      if (response.ok) {
        const result = await response.json();
        console.log(`✅ Undo successful using ${successMethod}:`, result);

        // Show success message with what was undone
        const message = result.message || 'Last transformation undone successfully';
        showToast('success', message);

        // Log remaining steps
        if (result.remaining_steps && result.remaining_steps.length > 0) {
          console.log('📋 Remaining transformations:', result.remaining_steps);
        }

        // Refresh the dataset to show reverted changes
        await refreshCurrentDataset();

        // If history panel is open, refresh it too
        if (selectedTransformation === 'get_history') {
          await fetchHistory();
        }
      } else if (response.status === 404) {
        showToast('info', 'No transformations to undo');
      } else {
        const errorText = await response.text();
        console.error('❌ Undo failed:', errorText);
        showToast('error', `Failed to undo: ${errorText}`);
      }
    } catch (error) {
      console.error('❌ Error undoing transformation:', error);
      showToast('error', 'Failed to undo transformation. Please check your connection.');
    } finally {
      setIsUndoing(false);
    }
  };

  // Handle reset to original - FIXED VERSION
  const handleReset = async () => {
    if (!selectedDataset) return;

    setIsResetting(true);
    console.log('🔄 Resetting dataset to original:', selectedDataset.name);

    try {
      // Try different possible endpoint names
      const endpointVariations = [
        `http://127.0.0.1:8000/reset-to-original/?file_name=${encodeURIComponent(selectedDataset.name)}`,
        `http://127.0.0.1:8000/reset/?file_name=${encodeURIComponent(selectedDataset.name)}`,
        `http://127.0.0.1:8000/reset-dataset/?file_name=${encodeURIComponent(selectedDataset.name)}`,
        `http://127.0.0.1:8000/revert/?file_name=${encodeURIComponent(selectedDataset.name)}`
      ];

      let response = null;
      let successMethod = '';
      let successfulEndpoint = '';

      // Try each endpoint variation
      for (const endpoint of endpointVariations) {
        console.log(`🔄 Trying endpoint: ${endpoint}`);

        // Try POST first (most common for state-changing operations)
        response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            "X-API-Key": EXCEL_API_KEY
          }
        });
        successMethod = 'POST';

        if (response.ok) {
          successfulEndpoint = endpoint;
          break;
        }

        // If POST fails, try GET
        if (response.status === 405) {
          console.log(`⚠️ POST not allowed for ${endpoint}, trying GET...`);
          response = await fetch(endpoint, {
            method: 'GET',
            headers: {
              "X-API-Key": EXCEL_API_KEY
            }
          });
          successMethod = 'GET';

          if (response.ok) {
            successfulEndpoint = endpoint;
            break;
          }
        }

        // If GET fails, try PUT
        if (response.status === 405) {
          console.log(`⚠️ GET not allowed for ${endpoint}, trying PUT...`);
          response = await fetch(endpoint, {
            method: 'PUT',
            headers: {
              "X-API-Key": EXCEL_API_KEY
            }
          });
          successMethod = 'PUT';

          if (response.ok) {
            successfulEndpoint = endpoint;
            break;
          }
        }
      }

      if (response && response.ok) {
        let result;
        try {
          result = await response.json();
        } catch (e) {
          // If response is not JSON, try to get text
          const textResponse = await response.text();
          result = { message: textResponse || 'Reset successful' };
        }

        console.log(`✅ Reset successful using ${successMethod} on ${successfulEndpoint}:`, result);

        // Show success message
        const message = result.message || 'Dataset reset to original successfully';
        showToast('success', message);
        setHasTransformations(false);
        // Refresh the dataset to show original state
        await refreshCurrentDataset();

        // If history panel is open, refresh it too (should be empty now)
        if (selectedTransformation === 'get_history') {
          await fetchHistory();
        }

        // Close the reset modal
        setShowResetModal(false);

      } else {
        // If all endpoints failed
        const errorStatus = response ? response.status : 'No response';
        const errorText = response ? await response.text() : 'Network error or endpoint not found';

        console.error('❌ All reset attempts failed. Last status:', errorStatus, errorText);

        if (response && response.status === 404) {
          showToast('info', 'Reset endpoint not found or dataset is already in original state');
        } else {
          showToast('error', `Reset failed: ${errorText || 'Please check if the reset endpoint exists'}`);
        }

        // Provide helpful debugging info
        console.log('🔧 Debug info - Check if these endpoints exist:');
        endpointVariations.forEach(endpoint => console.log(`- ${endpoint}`));
      }

    } catch (error) {
      console.error('❌ Error resetting dataset:', error);
      showToast('error', `Failed to reset dataset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsResetting(false);
    }
  };

  // Refresh current dataset without closing viewer
  const refreshCurrentDataset = async () => {
    if (!selectedDataset) return;

    console.log('🔄 Refreshing dataset:', selectedDataset.name);

    try {
      const encodedFilename = encodeURIComponent(selectedDataset.name);
      const apiUrl = `http://127.0.0.1:8000/view-data/?file_name=${encodedFilename}`;

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });

      if (response.ok) {
        const fullDataResponse = await response.json();
        const fullData = fullDataResponse.data || [];
        const columnHeaders = fullDataResponse.columns || [];
        const rows = fullDataResponse.rows || fullData.length;
        const columns = columnHeaders.length;

        const updatedDataset = {
          ...selectedDataset,
          fullData: fullData,
          rows: rows,
          columns: columns,
          columnHeaders: columnHeaders
        };

        setSelectedDataset(updatedDataset);
        console.log('✅ Dataset refreshed successfully');
      }
    } catch (error) {
      console.error('❌ Error refreshing dataset:', error);
    }
  };

  const getAcceptedFileTypes = (type: FileType) => {
    switch (type) {
      case 'csv':
        return '.csv';
      case 'excel':
        return '.xlsx,.xls';
      case 'json':
        return '.json';
      default:
        return '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const handleDatasetFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    const file = files && files[0] ? files[0] : null;

    if (file) {
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        showToast('error', 'File size exceeds 10MB limit');
        event.target.value = '';
        setSelectedFile(null);
        return;
      }

      const allowedTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/json'
      ];

      if (!allowedTypes.includes(file.type) && !file.name.match(/\.(csv|xlsx|xls|json)$/i)) {
        showToast('error', 'Please select a CSV, Excel, or JSON file');
        event.target.value = '';
        setSelectedFile(null);
        return;
      }
    }

    setSelectedFile(file);
  };

  // Upload dataset to API
  const handleDatasetUpload = async () => {
    if (!selectedFile || !selectedUploadType) {
      showToast('warning', 'Please select a file type and file to upload');
      return;
    }

    setUploading(true);
    console.log('📤 Uploading dataset:', selectedFile.name);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      let apiUrl = '';
      switch (selectedUploadType) {
        case 'csv':
          apiUrl = 'http://127.0.0.1:8000/upload-csv/';
          break;
        case 'excel':
          apiUrl = 'http://127.0.0.1:8000/upload-excel/';
          break;
        case 'json':
          apiUrl = 'http://127.0.0.1:8000/upload-json/';
          break;
        default:
          throw new Error('Unsupported file type');
      }

      const response = await fetch(apiUrl, {
        method: 'POST',
        body: formData,
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });

      if (response.ok) {
        const responseData = await response.json();
        console.log('✅ Upload successful:', responseData);

        closeDatasetModal();
        showToast('success', `Dataset "${selectedFile.name}" uploaded successfully!`);

        setTimeout(() => {
          fetchDatasetsFromAPI();
        }, 500);

      } else {
        const errorText = await response.text();
        console.error('❌ Upload failed:', response.status, errorText);
        showToast('error', `Upload failed: ${errorText}`);
      }
    } catch (error) {
      console.error('❌ Error uploading dataset:', error);
      showToast('error', `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setUploading(false);
    }
  };

  // Delete dataset from API
  const handleDeleteDataset = async (dataset: UploadedDataset, event: React.MouseEvent) => {
    event.stopPropagation();

    setDatasetToDelete(dataset);
    setDeleteModalOpen(true);
  };

  // Confirm delete function
  const confirmDelete = async () => {
    if (!datasetToDelete) return;

    console.log('🗑️ Deleting dataset:', datasetToDelete.name);

    try {
      const filename = encodeURIComponent(datasetToDelete.name);
      const response = await fetch(`http://127.0.0.1:8000/delete-upload/?file_name=${filename}`, {
        method: 'DELETE',
        headers: {
          "X-API-Key": EXCEL_API_KEY
        }
      });

      if (response.ok) {
        console.log('✅ Dataset deleted successfully');
        showToast('success', 'Dataset deleted successfully!');
        fetchDatasetsFromAPI();
      } else {
        const errorText = await response.text();
        console.error('❌ Delete failed:', errorText);
        showToast('error', `Delete failed: ${errorText}`);
      }
    } catch (error) {
      console.error('❌ Error deleting dataset:', error);
      showToast('error', 'Failed to delete dataset');
    } finally {
      setDeleteModalOpen(false);
      setDatasetToDelete(null);
    }
  };

  // Cancel delete function
  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setDatasetToDelete(null);
  };

  const getFileIcon = (type: FileType) => {
    switch (type) {
      case 'csv':
        return <FileText className="w-6 h-6 text-blue-600" />;
      case 'excel':
        return <FileSpreadsheet className="w-6 h-6 text-green-600" />;
      case 'json':
        return <FileJson className="w-6 h-6 text-purple-600" />;
      default:
        return <Upload className="w-6 h-6 text-gray-600" />;
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return 'Unknown';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date | string): string => {
    if (!date) return 'Unknown';
    try {
      const dateObj = date instanceof Date ? date : new Date(date);
      return dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  };

  const getColumnHeaders = (dataset: UploadedDataset): string[] => {
    if (dataset.columnHeaders && dataset.columnHeaders.length > 0) {
      return dataset.columnHeaders;
    }

    if (!dataset.fullData || dataset.fullData.length === 0) {
      return Array.from({ length: dataset.columns }, (_, i) => `Column ${i + 1}`);
    }

    if (Array.isArray(dataset.fullData[0])) {
      return dataset.fullData[0].map((_, index) => `Column ${index + 1}`);
    } else {
      return Object.keys(dataset.fullData[0]);
    }
  };

  // Transformation options
  const transformationOptions = [
    { id: 'transform', label: 'Transform Data', icon: <Wand2 className="h-5 w-5" />, color: 'blue' },
    { id: 'rename_column', label: 'Rename Column', icon: <Type className="h-5 w-5" />, color: 'green' },
    { id: 'type_cast', label: 'Type Cast', icon: <FileText className="h-5 w-5" />, color: 'purple' },
    { id: 'group_and_aggregate', label: 'Group & Aggregate', icon: <Database className="h-5 w-5" />, color: 'orange' },
    { id: 'filter_by_date', label: 'Filter by Date', icon: <Calendar className="h-5 w-5" />, color: 'pink' },
    { id: 'get_history', label: 'Get History', icon: <History className="h-5 w-5" />, color: 'gray' },
  ];

  return (
    <div>
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-[100] space-y-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`${getToastColor(toast.type)} text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px] max-w-[500px] animate-slide-in`}
          >
            <div className="flex-shrink-0">
              {getToastIcon(toast.type)}
            </div>
            <p className="flex-1 text-sm font-medium">{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="flex-shrink-0 hover:bg-white/20 rounded p-1 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="p-6 space-y-8">
        {/* Header with Upload Dataset Button */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">External Datasets</h1>
          <div className="flex space-x-3">
            <div className="relative tables-dropdown-container">
              <button
                onClick={fetchDatabaseTables}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg flex items-center space-x-2 shadow-sm transition-colors duration-150 hover:bg-purple-700"
              >
                <Table className="h-4 w-4" />
                <span>View Tables</span>
                {loadingTables && <Loader2 className="h-4 w-4 animate-spin ml-1" />}
              </button>

              {/* Tables Dropdown */}
              {showTablesDropdown && (
                <div
                  className="fixed bg-white rounded-lg shadow-2xl border-2 border-gray-200 z-50 w-80 max-h-96 overflow-hidden flex flex-col"
                  style={{
                    top: `${tablesDropdownPosition.top}px`,
                    left: `${tablesDropdownPosition.left}px`
                  }}
                >
                  {/* Dropdown Header */}
                  <div className="px-4 py-3 bg-gradient-to-r from-purple-50 to-purple-100 border-b border-green-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Database className="h-5 w-5 text-purple-600" />
                        <h3 className="text-sm font-bold text-gray-900">Database Tables</h3>
                      </div>
                      <button
                        onClick={() => setShowTablesDropdown(false)}
                        className="text-gray-500 hover:text-gray-700 p-1 hover:bg-white/50 rounded transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {databaseTables.length > 0 && (
                      <p className="text-xs text-gray-600 mt-1">{databaseTables.length} tables found</p>
                    )}
                  </div>

                  {/* Tables List */}
                  <div className="flex-1 overflow-y-auto">
                    {loadingTables ? (
                      <div className="flex flex-col items-center justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-green-600 mb-2" />
                        <p className="text-sm text-gray-600">Loading tables...</p>
                      </div>
                    ) : databaseTables.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-8">
                        <Database className="h-12 w-12 text-gray-300 mb-2" />
                        <p className="text-sm text-gray-600">No tables found</p>
                      </div>
                    ) : (
                      <div className="py-2">
                        {databaseTables.map((tableName, index) => (
                          <button
                            key={index}
                            onClick={() => viewTableData(tableName)}
                            className="w-full px-4 py-3 flex items-center gap-3 hover:bg-purple-50 transition-colors border-b border-gray-100 last:border-b-0 group"
                          >
                            <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition-colors">
                              <Table className="h-4 w-4 text-purple-600" />
                            </div>
                            <div className="flex-1 text-left">
                              <p className="text-sm font-medium text-gray-900 group-hover:text-purple-600 transition-colors">
                                {tableName}
                              </p>
                              <p className="text-xs text-gray-500">Click to view data</p>
                            </div>
                            <Eye className="h-4 w-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={openFileTypeModal}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center space-x-2 shadow-sm transition-colors duration-150 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              <span>Upload Dataset</span>
            </button>
          </div>
        </div>



        {/* Uploaded Datasets Grid */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Uploaded Datasets</h2>

          {loadingDatasets ? (
            <div className="flex flex-col justify-center items-center h-64 border-2 border-dashed border-gray-300 rounded-lg">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
              <span className="text-lg text-gray-600">Loading datasets...</span>
            </div>
          ) : uploadedDatasets.length === 0 ? (
            <div className="flex flex-col justify-center items-center h-64 border-2 border-dashed border-gray-300 rounded-lg">
              <Database className="h-16 w-16 text-gray-400 mb-4" />
              <p className="text-gray-600 text-lg font-medium">No datasets uploaded yet</p>
              <p className="text-gray-500 text-sm mt-2">Click "Upload Dataset" to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {uploadedDatasets.map((dataset) => (
                <div
                  key={dataset.id}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border-2 border-gray-200 hover:border-blue-400 overflow-hidden group"
                >
                  {/* Dataset Card Header */}
                  <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="flex-shrink-0">
                          {getFileIcon(dataset.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-bold text-gray-900 truncate" title={dataset.name}>
                            {dataset.name}
                          </h3>
                          <p className="text-xs text-gray-500 mt-1">
                            {dataset.type.toUpperCase()} File
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => handleDeleteDataset(dataset, e)}
                        className="ml-2 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Delete dataset"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Dataset Card Body */}
                  <div className="p-5 space-y-3">
                    <div className="grid grid-cols-1 gap-3 text-sm">
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <p className="text-xs text-blue-600 font-medium mb-1">Uploaded</p>
                        <p className="text-xs text-gray-700 font-semibold">{formatDate(dataset.uploadDate)}</p>
                      </div>
                    </div>

                    {/* View Button */}
                    <button
                      onClick={() => openViewer(dataset)}
                      className="w-full mt-4 px-4 py-3 bg-blue-600 text-white rounded-lg flex items-center justify-center space-x-2 hover:bg-blue-700 transition-colors duration-200 font-medium shadow-sm group-hover:shadow-md"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Dataset</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* File Type Selection Modal */}
        {showDatasetModal && !selectedUploadType && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Select File Type</h3>
                  <button
                    onClick={closeDatasetModal}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* CSV Option */}
                  <button
                    onClick={() => selectUploadType('csv')}
                    className="group relative bg-white hover:bg-gray-50 rounded-xl p-6 border-2 border-gray-300 hover:border-blue-500 transition-all duration-300 hover:shadow-xl hover:scale-105"
                  >
                    <div className="flex flex-col items-center space-y-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                        <FileText className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-center">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">CSV File</h3>
                        <p className="text-sm text-gray-600">Upload comma-separated values</p>
                      </div>
                    </div>
                  </button>

                  {/* Excel Option */}
                  <button
                    onClick={() => selectUploadType('excel')}
                    className="group relative bg-white hover:bg-gray-50 rounded-xl p-6 border-2 border-gray-300 hover:border-green-500 transition-all duration-300 hover:shadow-xl hover:scale-105"
                  >
                    <div className="flex flex-col items-center space-y-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-green-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                        <FileSpreadsheet className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-center">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">Excel File</h3>
                        <p className="text-sm text-gray-600">Upload Excel spreadsheet</p>
                      </div>
                    </div>
                  </button>

                  {/* JSON Option */}
                  <button
                    onClick={() => selectUploadType('json')}
                    className="group relative bg-white hover:bg-gray-50 rounded-xl p-6 border-2 border-gray-300 hover:border-purple-500 transition-all duration-300 hover:shadow-xl hover:scale-105"
                  >
                    <div className="flex flex-col items-center space-y-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-purple-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                        <FileJson className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-center">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">JSON File</h3>
                        <p className="text-sm text-gray-600">Upload JSON data file</p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}


        {/* File Upload Modal */}
        {showDatasetModal && selectedUploadType && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">
                    Upload {selectedUploadType.toUpperCase()} File
                  </h3>
                  <button
                    onClick={closeDatasetModal}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload {selectedUploadType.toUpperCase()} File *
                  </label>
                  <input
                    type="file"
                    onChange={handleDatasetFileChange}
                    accept={getAcceptedFileTypes(selectedUploadType)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Supported format: {selectedUploadType.toUpperCase()} (Max 10MB)
                  </p>
                  {selectedFile && (
                    <p className="mt-1 text-xs text-green-600 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Selected: {selectedFile.name}
                    </p>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded p-3">
                  <p className="text-xs text-blue-800">
                    <strong>Note:</strong> The system will automatically extract and process your {selectedUploadType.toUpperCase()} dataset.
                  </p>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedUploadType(null)}
                  disabled={uploading}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  onClick={handleDatasetUpload}
                  disabled={uploading || !selectedFile}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>Upload Dataset</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteModalOpen && datasetToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Confirm Delete</h3>
                  <button
                    onClick={cancelDelete}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="px-6 py-4">
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="h-8 w-8 text-red-500" />
                  <div>
                    <p className="text-gray-700 font-medium">
                      Are you sure you want to delete{' '}
                      <span className="font-bold text-red-800">{datasetToDelete.name}</span>?
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      This action cannot be undone.
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center space-x-2"
                >
                  <X className="h-4 w-4" />
                  <span>Delete Dataset</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reset Confirmation Modal */}
        {showResetModal && selectedDataset && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium text-gray-900">Confirm Reset</h3>
                  <button
                    onClick={() => setShowResetModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                    disabled={isResetting}
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="px-6 py-4">
                <div className="flex items-start gap-3 mb-4">
                  <AlertTriangle className="h-8 w-8 text-orange-500 flex-shrink-0" />
                  <div>
                    <p className="text-gray-700 font-medium">
                      Are you sure you want to reset{' '}
                      <span className="font-bold text-orange-800">{selectedDataset.name}</span>{' '}
                      to its original state?
                    </p>
                    <p className="text-sm text-gray-600 mt-2">
                      This will remove ALL transformations:
                    </p>
                    <ul className="text-sm text-gray-600 mt-2 list-disc list-inside space-y-1">
                      <li>All column renames will be reverted</li>
                      <li>All type conversions will be undone</li>
                      <li>All filters will be removed</li>
                      <li>Dataset will return to upload state</li>
                    </ul>
                    <p className="text-sm text-red-600 font-medium mt-3">
                      ⚠️ This action cannot be undone!
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  onClick={() => setShowResetModal(false)}
                  disabled={isResetting}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReset}
                  disabled={isResetting}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isResetting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Resetting...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      <span>Reset to Original</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}


        {/* Dataset Viewer Modal - FULLSCREEN with Edit Panel */}
        {isViewerOpen && selectedDataset && (
          <div className="fixed inset-0 bg-white z-50 flex flex-col">
            {/* Viewer Header - Fixed at top */}
            <div className="flex items-center justify-between px-6 py-4 border-b-2 border-gray-200 bg-gradient-to-r from-blue-50 to-white shadow-sm">
              <div className="flex items-center gap-3">
                {getFileIcon(selectedDataset.type)}
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedDataset.name}</h3>
                  <p className="text-sm text-gray-600">
                    {selectedDataset.rows > 0 ? (
                      <>
                      </>
                    ) : (
                      'Loading...'
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleEditPanel}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-all duration-200 ${isEditPanelOpen
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white text-blue-600 border-2 border-blue-600 hover:bg-blue-50'
                    }`}
                >
                  <Edit3 className="h-5 w-5" />
                  <span>{isEditPanelOpen ? 'Close Edit' : 'Edit Dataset'}</span>
                </button>
                <button
                  onClick={closeViewer}
                  className="p-2 rounded-lg hover:bg-red-50 hover:text-red-600 transition-all duration-200 group"
                  title="Close viewer"
                >
                  <X className="w-6 h-6 text-gray-600 group-hover:text-red-600" />
                </button>
              </div>
            </div>

            {/* Main Content Area with Edit Panel */}
            <div className="flex-1 flex overflow-hidden">
              {/* Left Edit Panel */}
              <div
                className={`bg-gray-50 border-r-2 border-gray-200 transition-all duration-300 ease-in-out ${isEditPanelOpen ? 'w-80' : 'w-0'
                  } overflow-hidden`}
              >
                {isEditPanelOpen && (
                  <div className="h-full flex flex-col">
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                      {transformationOptions.map((option) => (
                        <button
                          key={option.id}
                          onClick={() => handleTransformationSelect(option.id)}
                          className={`w-full p-4 rounded-lg flex items-center gap-3 transition-all duration-200 ${selectedTransformation === option.id
                            ? `bg-${option.color}-100 border-2 border-${option.color}-500 shadow-md`
                            : 'bg-white border-2 border-gray-200 hover:border-gray-400 hover:shadow-sm'
                            }`}
                        >
                          <div className={`p-2 rounded-lg bg-${option.color}-100 text-${option.color}-600`}>
                            {option.icon}
                          </div>
                          <span className="text-sm font-medium text-gray-900">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Middle Content Area - Dataset Table */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Stats Bar */}
                {selectedDataset.rows > 0 && (
                  <div className="flex items-center gap-4 px-6 py-3 bg-gray-50 border-b border-gray-200">
                    <div className="flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-lg">
                      <div className="text-sm font-medium text-blue-700">Rows:</div>
                      <div className="text-lg font-bold text-blue-600">{selectedDataset.rows.toLocaleString()}</div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
                      <div className="text-sm font-medium text-green-700">Columns:</div>
                      <div className="text-lg font-bold text-green-600">{selectedDataset.columns}</div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-purple-100 rounded-lg">
                      <div className="text-sm font-medium text-purple-700">Type:</div>
                      <div className="text-lg font-bold text-purple-600">{selectedDataset.type.toUpperCase()}</div>
                    </div>
                    <button
                      onClick={handleUndo}
                      disabled={isUndoing || !hasTransformations}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-100 rounded-lg hover:bg-purple-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title={hasTransformations ? "Undo last transformation" : "No transformations to undo"}
                    >
                      {isUndoing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-purple-700" />
                          <div className="text-sm font-medium text-purple-700">Undoing...</div>
                        </>
                      ) : (
                        <>
                          <RotateCcw className="h-4 w-4 text-purple-700" />
                          <div className="text-sm font-medium text-purple-700">Undo</div>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setShowResetModal(true)}
                      disabled={!hasTransformations}
                      className="flex items-center gap-2 px-4 py-2 bg-red-100 rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title={hasTransformations ? "Reset all transformations" : "No transformations to reset"}
                    >
                      <RefreshCw className="h-4 w-4 text-red-700" />
                      <div className="text-sm font-medium text-red-700">Reset</div>
                    </button>
                    <button
                      onClick={() => setIsSelectingColumns(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                    >
                      <Check className="h-4 w-4" />
                      <span>Select Columns</span>
                    </button>
                  </div>
                )}

                {/* Viewer Content - Scrollable area */}
                <div className="flex-1 overflow-hidden bg-gray-100">
                  {selectedDataset.fullData && selectedDataset.fullData.length > 0 ? (
                    <div className="h-full overflow-auto">
                      {/* Column Selection Header */}
                      {isSelectingColumns && (
                        <div className="sticky top-0 z-30 bg-yellow-50 border-b border-yellow-200 px-4 py-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={areAllColumnsSelected()}
                                  onChange={toggleSelectAll}
                                  className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                                />
                                <span className="text-sm font-medium text-gray-700">
                                  {areAllColumnsSelected() ? 'Deselect All' : 'Select All'}
                                </span>
                              </div>
                              <span className="text-sm text-gray-600">
                                {selectedColumns.size} of {getColumnHeaders(selectedDataset).length} columns selected
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setIsSelectingColumns(false)}
                                className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => {
                                  console.log('Selected columns:', Array.from(selectedColumns));
                                  setIsSelectingColumns(false);
                                }}
                                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                                disabled={selectedColumns.size === 0}
                              >
                                Edit Selected ({selectedColumns.size})
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      <table className="min-w-full bg-white border-collapse">
                        <thead className="sticky top-0 z-10 shadow-md">
                          <tr className="bg-gradient-to-r from-gray-800 to-gray-700">
                            <th className="px-4 py-3 text-left text-xs font-bold text-white border-r border-gray-600 bg-gray-900 sticky left-0 z-20 min-w-[60px]">
                              {isSelectingColumns ? (
                                <div className="flex items-center gap-2">
                                  <span>#</span>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between">
                                  <span>#</span>
                                  <button
                                    onClick={() => setIsSelectingColumns(true)}
                                    className="ml-2 p-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                                    title="Select columns to edit"
                                  >
                                    Select
                                  </button>
                                </div>
                              )}
                            </th>
                            {getColumnHeaders(selectedDataset).map((header, index) => (
                              <th
                                key={index}
                                className="px-6 py-3 text-left text-sm font-semibold text-white border-r border-gray-600 whitespace-nowrap min-w-[150px]"
                              >
                                <div className="flex items-center gap-2">
                                  {isSelectingColumns && (
                                    <input
                                      type="checkbox"
                                      checked={selectedColumns.has(header)}
                                      onChange={() => toggleColumnSelection(header)}
                                      className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                                    />
                                  )}
                                  <span className={isSelectingColumns ? selectedColumns.has(header) ? 'text-yellow-300 font-bold' : 'text-gray-300' : ''}>
                                    {header}
                                  </span>
                                </div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {selectedDataset.fullData.map((row, rowIndex) => (
                            <tr
                              key={rowIndex}
                              className={`${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                                } hover:bg-blue-50 transition-colors border-b border-gray-200`}
                            >
                              <td className="px-4 py-3 text-xs text-gray-600 font-semibold border-r border-gray-200 bg-gray-100 sticky left-0 z-10 text-center">
                                {rowIndex + 1}
                              </td>
                              {getColumnHeaders(selectedDataset).map((header, cellIndex) => (
                                <td
                                  key={cellIndex}
                                  className={`px-6 py-3 text-sm text-gray-800 border-r border-gray-200 whitespace-nowrap ${isSelectingColumns && selectedColumns.has(header) ? 'bg-yellow-50 border-yellow-200' : ''
                                    }`}
                                >
                                  {String(row[header] !== undefined && row[header] !== null ? row[header] : '')}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-center items-center h-full bg-gradient-to-br from-gray-50 to-gray-100">
                      <Loader2 className="h-16 w-16 animate-spin text-blue-600 mb-4" />
                      <span className="text-xl text-gray-700 font-semibold">Loading dataset...</span>
                      <span className="text-sm text-gray-500 mt-2">Please wait while we fetch your data</span>
                    </div>
                  )}
                </div>

                {/* Footer Info Bar */}
                {selectedDataset.fullData && selectedDataset.fullData.length > 0 && (
                  <div className="px-6 py-3 bg-gray-800 text-white border-t border-gray-700 flex items-center justify-between">
                    <div className="flex items-center gap-6 text-sm">
                      <span className="flex items-center gap-2">
                        <FileSpreadsheet className="h-4 w-4" />
                        <strong>Dataset:</strong> {selectedDataset.name}
                      </span>
                      <span className="flex items-center gap-2">
                        <Database className="h-4 w-4" />
                        <strong>Total Records:</strong> {selectedDataset.rows.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-300">
                      Displaying all data in Excel-like format
                    </div>
                  </div>
                )}
              </div>

              {/* Right Form Panel - Shows when transformation is selected */}
              <div
                className={`bg-white border-l-2 border-gray-200 transition-all duration-300 ease-in-out ${selectedTransformation ? 'w-96' : 'w-0'
                  } overflow-hidden`}
              >
                {/* RENAME COLUMN FORM */}
                {selectedTransformation === 'rename_column' && (
                  <div className="h-full flex flex-col">
                    {/* Form Header */}
                    <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-green-50 to-white">
                      <div className="flex items-center gap-2">
                        <Type className="h-6 w-6 text-green-600" />
                        <h3 className="text-lg font-bold text-gray-900">Rename Column</h3>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">Change a column's name</p>
                    </div>

                    {/* Form Content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                      {/* File Name Display */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Dataset Name
                        </label>
                        <div className="px-4 py-3 bg-gray-100 rounded-lg border border-gray-300">
                          <div className="flex items-center gap-2">
                            {getFileIcon(selectedDataset.type)}
                            <span className="text-sm font-semibold text-gray-900">
                              {selectedDataset.name}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Old Column Name Dropdown */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Select Column to Rename <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={renameOldColumn}
                          onChange={(e) => setRenameOldColumn(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white text-gray-900"
                        >
                          <option value="">-- Select a column --</option>
                          {getColumnHeaders(selectedDataset).map((header, index) => (
                            <option key={index} value={header}>
                              {header}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* New Column Name Input */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          New Column Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={renameNewColumn}
                          onChange={(e) => setRenameNewColumn(e.target.value)}
                          placeholder="Enter new column name"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>

                      {/* Info Box */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                          <div className="text-sm text-blue-800">
                            <p className="font-medium mb-1">Important:</p>
                            <ul className="list-disc list-inside space-y-1 text-xs">
                              <li>This will rename the column in the original dataset</li>
                              <li>The change will be reflected immediately</li>
                              <li>Make sure the new name doesn't already exist</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Form Footer */}
                    <div className="p-6 border-t border-gray-200 bg-gray-50 space-y-3">
                      <button
                        onClick={handleRenameColumn}
                        disabled={!renameOldColumn || !renameNewColumn || isRenamingColumn}
                        className="w-full px-6 py-3 bg-green-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-green-700 transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isRenamingColumn ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Renaming...</span>
                          </>
                        ) : (
                          <>
                            <Save className="h-5 w-5" />
                            <span>Save Changes</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setSelectedTransformation(null);
                          setRenameOldColumn('');
                          setRenameNewColumn('');
                        }}
                        disabled={isRenamingColumn}
                        className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* TYPE CAST FORM */}
                {selectedTransformation === 'type_cast' && (
                  <div className="h-full flex flex-col">
                    {/* Form Header */}
                    <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-white">
                      <div className="flex items-center gap-2">
                        <FileText className="h-6 w-6 text-purple-600" />
                        <h3 className="text-lg font-bold text-gray-900">Type Cast</h3>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">Convert column data type</p>
                    </div>

                    {/* Form Content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                      {/* File Name Display */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Dataset Name
                        </label>
                        <div className="px-4 py-3 bg-gray-100 rounded-lg border border-gray-300">
                          <div className="flex items-center gap-2">
                            {getFileIcon(selectedDataset.type)}
                            <span className="text-sm font-semibold text-gray-900">
                              {selectedDataset.name}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Column Name Dropdown */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Select Column <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={typeCastColumn}
                          onChange={(e) => setTypeCastColumn(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900"
                        >
                          <option value="">-- Select a column --</option>
                          {getColumnHeaders(selectedDataset).map((header, index) => (
                            <option key={index} value={header}>
                              {header}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Data Type Dropdown */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Convert To <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={typeCastNewType}
                          onChange={(e) => setTypeCastNewType(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-gray-900"
                        >
                          <option value="">-- Select data type --</option>
                          <option value="int">Integer (int)</option>
                          <option value="float">Float (float)</option>
                          <option value="string">String (str)</option>
                          <option value="bool">Boolean (bool)</option>
                          <option value="datetime">DateTime (datetime)</option>
                          <option value="category">Category (category)</option>
                        </select>
                      </div>

                      {/* Info Box */}
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                          <div className="text-sm text-yellow-800">
                            <p className="font-medium mb-1">Warning:</p>
                            <ul className="list-disc list-inside space-y-1 text-xs">
                              <li>Converting data types may result in data loss</li>
                              <li>Invalid conversions will be set to null/NaN</li>
                              <li>Make sure the data is compatible with the target type</li>
                              <li>This operation modifies the original dataset</li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      {/* Type Examples */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm font-medium text-blue-900 mb-2">Common Use Cases:</p>
                        <ul className="text-xs text-blue-800 space-y-1">
                          <li><strong>int:</strong> Whole numbers (1, 2, 3)</li>
                          <li><strong>float:</strong> Decimal numbers (1.5, 2.7)</li>
                          <li><strong>string:</strong> Text data</li>
                          <li><strong>bool:</strong> True/False values</li>
                          <li><strong>datetime:</strong> Date and time values</li>
                        </ul>
                      </div>
                    </div>

                    {/* Form Footer */}
                    <div className="p-6 border-t border-gray-200 bg-gray-50 space-y-3">
                      <button
                        onClick={handleTypeCast}
                        disabled={!typeCastColumn || !typeCastNewType || isTypeCasting}
                        className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-purple-700 transition-colors font-medium shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isTypeCasting ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Converting...</span>
                          </>
                        ) : (
                          <>
                            <Save className="h-5 w-5" />
                            <span>Convert Type</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setSelectedTransformation(null);
                          setTypeCastColumn('');
                          setTypeCastNewType('');
                        }}
                        disabled={isTypeCasting}
                        className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* GET HISTORY PANEL */}
                {selectedTransformation === 'get_history' && (
                  <div className="h-full flex flex-col">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <History className="h-6 w-6 text-gray-600" />
                          <h3 className="text-lg font-bold text-gray-900">Transformation History</h3>
                        </div>
                        <button
                          onClick={fetchHistory}
                          disabled={isLoadingHistory}
                          className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
                          title="Refresh history"
                        >
                          <RefreshCw className={`h-5 w-5 text-gray-600 ${isLoadingHistory ? 'animate-spin' : ''}`} />
                        </button>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">View all changes made to this dataset</p>
                    </div>

                    {/* Dataset Info */}
                    <div className="p-4 bg-gray-50 border-b border-gray-200">
                      <div className="flex items-center gap-2">
                        {getFileIcon(selectedDataset.type)}
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{selectedDataset.name}</p>
                          <p className="text-xs text-gray-600">
                            {historyData.length} transformation{historyData.length !== 1 ? 's' : ''} recorded
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* History Content */}
                    <div className="flex-1 overflow-y-auto p-4">
                      {isLoadingHistory ? (
                        <div className="flex flex-col items-center justify-center h-full">
                          <Loader2 className="h-12 w-12 animate-spin text-gray-600 mb-4" />
                          <p className="text-sm text-gray-600">Loading history...</p>
                        </div>
                      ) : historyData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full">
                          <History className="h-16 w-16 text-gray-300 mb-4" />
                          <p className="text-sm font-medium text-gray-600">No history available</p>
                          <p className="text-xs text-gray-500 mt-1">Transformations will appear here</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {historyData.map((item, index) => (
                            <div
                              key={item.track_id}
                              className="bg-white rounded-lg border-2 border-gray-200 p-4 hover:border-blue-300 transition-colors"
                            >
                              {/* Version Number */}
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-sm font-bold text-blue-600">
                                      #{historyData.length - index}
                                    </span>
                                  </div>
                                  <span className="text-xs font-semibold text-gray-500">VERSION</span>
                                </div>
                              </div>

                              {/* Transformation Note */}
                              <div className="mb-3">
                                <p className="text-sm font-medium text-gray-900 mb-1">
                                  {item.note}
                                </p>
                              </div>

                              {/* Track ID */}
                              <div className="bg-gray-50 rounded p-2 border border-gray-200">
                                <p className="text-xs text-gray-500 mb-1">Track ID</p>
                                <code className="text-xs font-mono text-gray-700 break-all">
                                  {item.track_id}
                                </code>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-gray-200 bg-gray-50 space-y-3">
                      {historyData.length > 0 && (
                        <>
                          <button
                            onClick={handleUndo}
                            disabled={isUndoing}
                            className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                          >
                            {isUndoing ? (
                              <>
                                <Loader2 className="h-5 w-5 animate-spin" />
                                <span>Undoing...</span>
                              </>
                            ) : (
                              <>
                                <RotateCcw className="h-5 w-5" />
                                <span>Undo Latest</span>
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => setShowResetModal(true)}
                            className="w-full px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center gap-2"
                          >
                            <RefreshCw className="h-5 w-5" />
                            <span>Reset to Original</span>
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => {
                          setSelectedTransformation(null);
                          setHistoryData([]);
                        }}
                        className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}