'use client';

import { useState, useEffect, SetStateAction, useRef, ReactNode, useCallback } from "react";
import PptxGenJS from "pptxgenjs";
import { useSearchParams } from "next/navigation";
// import { MdManageSearch } from "react-icons/md";
import { FaPlay, FaPen, FaTrash, FaEdit } from "react-icons/fa";
import { FaFileUpload, FaCaretUp, FaCaretDown, FaUpload, FaTimes, FaComment } from 'react-icons/fa';
import axios from "axios";
import React from "react";
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
// import { useDropzone } from "react-dropzone";
import { PencilIcon, TrashIcon, PlusIcon, CheckIcon, ChevronUpIcon, ChevronDownIcon, Edit } from 'lucide-react';
import { Pie, Bar, Line } from "react-chartjs-2";
import { MdArrowDropDown, MdArrowDropUp } from 'react-icons/md';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  // ChartData,
} from "chart.js";
import Spinner from "../components/Spinner";
import { FiAlertTriangle, FiChevronDown, FiEdit, FiPlus, FiSave, FiTrash, FiX } from "react-icons/fi";
import { Settings, User } from "lucide-react";
import { toast } from "react-toastify";
import styles from "../CXO/CXO.module.css";
import ExcelTableComponent from "../components/ExcelTableComponent";
import TimelineSettings from "../components/TimelineSettings";
import ParameterSettings from "../components/ParameterSettings";
import { usePathname } from 'next/navigation';
import TallySetting from "../components/TallySetting";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

type Prompt = {
  created_by: string;
  // loggedInUserName: ReactNode;
  id: string;
  prompt_text: string;
  user_name?: string;
  prompt_title: string;
  created_at: Date | string;
  updated_at: Date | string;
};

type RunResult = {
  message?: string[];
  prompt_text: string;
  table?: {
    columns: string[];
    data: string[][];
  };
  detail?: string;
};

// interface ConfigurationDetails {
//   key1: string;
//   key2: number;
//   // Add other properties as per the actual structure
// }

// interface Item {
//   id?: string;
//   name?: string;
//   configuration_details: ConfigurationDetails;
// }

interface Item {
  id?: string;
  name?: string;
  configuration_details: Record<string, string>;
}



interface ChartDataFormat {
  labels: string[];
  categories?: string[];
  values: number[] | number[][];
  isStacked?: boolean;
}

interface ChartData {
  chart_type: string;
  data_format: ChartDataFormat;
  insight: string[];
}

// interface MasterDataItem {
//   id: number;
//   table_name: string;
//   file_name: string;
// }



interface MasterDataItem {
  id: string;
  fieldName: string;
  fieldDescription: string;
  fieldType: string;
  fieldLength: string;
  fieldValue: string;
}

interface MasterDataTable {
  id: string;
  table_name: string;
  description: string;
}





export default function Page() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const boardId = searchParams.get("board_id");
  // type Prompt = {
  //   id: string;
  //   prompt_text: string;
  //   user_name: string;
  // };
  const [isDropdownOpenn, setIsDropdownOpenn] = useState<string | null>(null);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [, setLoading] = useState(false);
  const [, setShowCharts] = useState(false);
  type TableRow = {
    id: string;
    table_name: string;
    table_description: string;
    files: { id: string; month_year: string; filename: string; created_at: string }[];
  };

  const [rows, setRows] = useState<TableRow[]>([]);

  // const loggedInUserEmail = localStorage.getItem('loggedInUserEmail');
  // const [data, setData] = useState([]);
  const [newPromptName, setNewPromptName] = useState("");
  const [error, setError] = useState<string | null>(null);
  // const [loadingManageTables, setLoadingManageTables] = useState(false);
  // const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModallOpen, setIsModallOpen] = useState(false);
  type RunResult = {
    data: any;
    message: string[];
    table: {
      columns: string[];
      data: string[][];
    };
    charts: ChartData[];
    prompt_text?: string;
  };

  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [view,] = useState("manage-tables");
  const [isRunClicked, setIsRunClicked] = useState(false);
  const [hasReprompted, setHasReprompted] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    tableName: "",
    tableDescription: "",
  });
  const [editPromptId, setEditPromptId] = useState<string | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  // const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedPrompt, setSelectedPrompt] = useState("");
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [, setLoadingPromptPlay] = useState<string | null>(null);
  const [loadingPromptsRepository,] = useState(false);
  const [activeTab, setActiveTab] = useState("prompts"); // State to manage active tab
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [editRow, setEditRow] = useState<TableRow | null>(null);
  const [, setDocId] = useState<string | null>(null);
  const [editRowId, setEditRowId] = useState<string | null>(null);
  const [editRowKey, setEditRowKey] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, Record<string, string>>>({});
  type DocumentationItem = {
    board_id(board_id: any): unknown;
    id: string;
    name: string;
    configuration_details: Record<string, string>;
  };
  const [isOpen, setIsOpen] = useState(false);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  type Comment = {
    editedAt: any;
    id: number;
    text: string;
    createdAt: string;
  };
  const [isUploading, setIsUploading] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [savedComments, setSavedComments] = useState<Comment[]>([]);
  const [currentPromptId, setCurrentPromptId] = useState<string | null>(null);
  // Store comments for each prompt
  const [commentsMap, setCommentsMap] = useState<{
    [promptId: string]: Array<{
      id: number;
      text: string;
      createdAt: Date;
      editedAt: Date | null;
    }>
  }>({});
  const [promptsLoading, setPromptsLoading] = useState(false);
  const [showPromptsModal, setShowPromptsModal] = useState(false);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);

  const [isUploadModalOpenMaster, setUploadModalOpenMaster] = useState(false);
  const [selectedFileMaster, setSelectedFileMaster] = useState<File | null>(null);
  const [itemss, setItemss] = useState<MasterDataItem[]>([]); // To store fetched items
  const [isLoadingMaster, setIsLoadingMaster] = useState(false);
  const [tableNameMaster, setTableNameMaster] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValuess, setEditValuess] = useState<Partial<MasterDataItem>>({});
  const [showTableModal, setShowTableModal] = useState(false);
  const [tables, setTables] = useState<MasterDataTable[]>([]);
  const [newTable, setNewTable] = useState({
    table_name: '',
    description: ''
  });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTable, setEditingTable] = useState<MasterDataTable | null>(null);
  const [editTableData, setEditTableData] = useState({
    table_name: '',
    description: ''
  });


  const [showDeleteModal, setShowDeleteModal] = useState(false);
  type MasterDataTable = { id: string; table_name: string; description?: string }; // Add/adjust this type as needed
  const [settingsToDelete, setSettingsToDelete] = useState<MasterDataTable | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [dropDownOpen, setDropDownOpen] = useState<Record<string, boolean>>({});
  const [loadingg, setLoadingg] = useState(false);
  const [errorr, setErrorr] = useState<string | null>(null);
  const [rowss, setRowss] = useState<MasterDataItem[]>([
    // {
    //   id: '1',
    //   fieldName: 'z.company_name',
    //   fieldDescription: 'z.company_description',
    //   fieldType: 'character',
    //   fieldLength: 'length',
    //   fieldValue: 'value'
    // }
  ]);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailData, setEmailData] = useState({ email: '', subject: '', message: '', tableOption: 'limited', reportType: '' });
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const currentDate = new Date();
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`; // Format: YYYY-MM-DD
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    rowToDelete: TableRow | null;
  }>({
    isOpen: false,
    rowToDelete: null,
  });


  const [searchTermRepository, setSearchTermRepository] = useState("");


  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
    
    const EXCEL_API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

  // Filter repository prompts based on search term
  const filteredRepositoryPrompts = prompts.filter(prompt =>
    prompt.prompt_text.toLowerCase().includes(searchTermRepository.toLowerCase()) ||
    (prompt.user_name && prompt.user_name.toLowerCase().includes(searchTermRepository.toLowerCase()))
  );
  // const [prompts, setPrompts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [filteredPrompt, setFilteredPrompt] = useState<Prompt[]>([]);

  // Add this useEffect to filter prompts based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredPrompt(prompts);
    } else {
      const query = searchTerm.toLowerCase();
      const filtered = prompts.filter(prompt =>
        (prompt.prompt_title && prompt.prompt_title.toLowerCase().includes(query)) ||
        (prompt.prompt_text && prompt.prompt_text.toLowerCase().includes(query))
      );
      setFilteredPrompt(filtered);
    }
  }, [prompts, searchTerm]);

  // Filter prompts based on search term
  const filteredPrompts = prompts.filter(prompt =>
    prompt.prompt_text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (prompt.user_name && prompt.user_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );



  // Fetch user details from localStorage (Replace this with API call if needed)
  const [user, setUser] = useState({
    name: "",
    email: "",
    id: "",
    role: "",
  });



  // Fetch user details from localStorage inside useEffect
  useEffect(() => {

    setUser({
      name: localStorage.getItem("loggedInUserName") || "",
      email: localStorage.getItem("loggedInUserEmail") || "",
      id: localStorage.getItem("loggedInUserId") || "",
      role: localStorage.getItem("loggedInUserRole") || "",
    });

  }, []);


  // Toggle dropdown visibility
  const toggleDropdown = () => {
    setShowDropdown(!showDropdown);
  };


  const toggleDropdowns = (id: SetStateAction<string | null>) => {
    setIsDropdownOpenn(isDropdownOpenn === id ? null : id);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


const generatePPTBlob = async (includeTableData = true, tableRowOption = 'limited'): Promise<Blob> => {
  console.log(`Generating PPT Blob with includeTableData=${includeTableData}, tableOption=${tableRowOption}`);

  try {
    let ppt = new PptxGenJS();

    ppt.author = "Data Analysis Tool";
    ppt.company = "Your Company Name";
    ppt.subject = "Data Analysis Results";
    ppt.title = "Insight Analysis Report";

    const THEME = {
      primary: "2B579A",
      secondary: "4472C4",
      accent1: "ED7D31",
      accent2: "70AD47",
      accent3: "5B9BD5",
      background: "FFFFFF",
      text: "2F3542",
      headerBackground: "F2F2F2"
    };

    ppt.defineSlideMaster({
      title: "MASTER_SLIDE",
      background: { color: THEME.background },
      margin: [0.5, 0.25, 0.5, 0.25],
      slideNumber: { x: 0.5, y: "95%", fontFace: "Arial", fontSize: 8, color: "666666" },
      objects: [
        { rect: { x: 0, y: 0, w: "100%", h: 0.6, fill: { color: THEME.primary } } },
        { rect: { x: 0, y: "97%", w: "100%", h: 0.2, fill: { color: THEME.primary } } }
      ]
    });

    ppt.defineSlideMaster({
      title: "CLEAN_MASTER_SLIDE",
      background: { color: THEME.background },
      margin: [0.5, 0.25, 0.5, 0.25],
      slideNumber: { x: 0.5, y: "95%", fontFace: "Arial", fontSize: 8, color: "666666" }
    });

 const cleanPromptText = (text: string) => {
      if (!text) return '';

      const cleaningPatterns = [
        /### \d+\.\s*\\.?\\[\s\S]?(?=###|\n\n|$)/g,
        /### \\.?\\[\s\S]?(?=###|\n\n|$)/g,
        /To analyze.*?(?=What is|How does|What are|\n\n|$)/g,
        /Here's a detailed plan:[\s\S]*?(?=What is|How does|What are|\n\n|$)/g,
        /\\*Expected Outcome\\[\s\S]$/g,
        /\\*Execution Steps\\[\s\S]$/g,
        /By following this approach[\s\S]*$/g,
        /- The dataset contains[\s\S]*?(?=What is|How does|What are|\n\n|$)/g
      ];

      let cleaned = text;
      cleaningPatterns.forEach(pattern => {
        cleaned = cleaned.replace(pattern, '');
      });

      const questionPattern = /(What is|What are|How does|How many|Which|Where|When|Why|Display|Show|Calculate|Find|Analyze|List)[^?]*\?/gi;
      const questions = cleaned.match(questionPattern);

      if (questions && questions.length > 0) {
        return questions.join('\n\n');
      }

      const lines = cleaned.split('\n').filter(line => line.trim().length > 0);
      const firstMeaningfulLine = lines.find(line =>
        line.trim().length > 10 &&
        !line.includes('###') &&
        !line.toLowerCase().includes('analysis') &&
        !line.toLowerCase().includes('approach') &&
        !line.toLowerCase().includes('methodology')
      );

      return firstMeaningfulLine || cleaned.substring(0, 200).trim();
    };

    const addTextAcrossSlides = (text: string | any[], title: string, options = {}) => {
      const maxCharsPerSlide = 800;
      if (!text || text.length === 0) return;

      const textChunks = [];
      let currentText = Array.isArray(text) ? text.join("\n") : String(text);

      while (currentText.length > 0) {
        if (currentText.length <= maxCharsPerSlide) {
          textChunks.push(currentText);
          break;
        }

        let breakPoint = currentText.lastIndexOf('\n', maxCharsPerSlide);
        if (breakPoint === -1 || breakPoint < maxCharsPerSlide * 0.5) {
          breakPoint = currentText.lastIndexOf('. ', maxCharsPerSlide);
          if (breakPoint === -1 || breakPoint < maxCharsPerSlide * 0.4) {
            breakPoint = currentText.lastIndexOf(' ', maxCharsPerSlide);
          }
        }

        if (breakPoint === -1) breakPoint = maxCharsPerSlide;

        textChunks.push(currentText.substring(0, breakPoint));
        currentText = currentText.substring(breakPoint).trim();
      }

      const totalSlides = textChunks.length;
      textChunks.forEach((chunk, index) => {
        const slide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

        slide.addText(`${title}${totalSlides > 1 ? ` (${index + 1}/${totalSlides})` : ''}`, {
          x: 0.5,
          y: 0.7,
          fontSize: 20,
          fontFace: "Arial",
          color: THEME.primary,
          bold: true,
          align: "left"
        });

        slide.addText(chunk, {
          x: 0.5,
          y: 1.3,
          w: 8.5,
          h: 5.0,
          fontSize: 13,
          fontFace: "Arial",
          color: THEME.text,
          wrap: true,
          breakLine: true,
          valign: "top",
          lineSpacing: 16,
          ...options
        });

        if (index < totalSlides - 1) {
          slide.addText("Continued on next slide...", {
            x: 0.5,
            y: 6.5,
            fontSize: 10,
            fontFace: "Arial",
            italic: true,
            color: "666666",
          });
        }
      });
    };

    const titleSlide = ppt.addSlide({ masterName: "MASTER_SLIDE" });
    titleSlide.addText("Insights Analysis Report", {
      x: 0.5,
      y: 2.0,
      fontFace: "Arial",
      fontSize: 36,
      color: THEME.primary,
      bold: true,
      align: "center"
    });

    titleSlide.addText("Generated on " + new Date().toLocaleDateString(), {
      x: 0.5,
      y: 3.0,
      fontFace: "Arial",
      fontSize: 18,
      color: THEME.text,
      align: "center"
    });

   // Add ONLY the current prompt (same as downloadPPT)
if (runResult?.prompt_text) {
  const cleanedPrompt = cleanPromptText(runResult.prompt_text);
  if (cleanedPrompt && cleanedPrompt.trim().length > 0) {
    addTextAcrossSlides(cleanedPrompt, "Prompt");
  }
}

    if (includeTableData && runResult?.table && runResult.table.data.length > 0) {
      try {
        const columns = runResult.table.columns;

        const tableHeader = columns.map(col => ({
          text: col,
          fontFace: "Arial",
          bold: true,
          fill: THEME.headerBackground,
          color: THEME.primary,
          fontSize: 11,
        }));

        let dataToDisplay;
        if (tableRowOption === 'all') {
          dataToDisplay = runResult.table.data;
        } else {
          const limitRows = Math.min(20, runResult.table.data.length);
          dataToDisplay = runResult.table.data.slice(0, limitRows);
        }

        const COLUMNS_PER_SLIDE_THRESHOLD = 8;

        if (columns.length > COLUMNS_PER_SLIDE_THRESHOLD) {
          const navSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

          navSlide.addText("Table Column Navigator", {
            x: 0.5,
            y: 0.7,
            fontSize: 20,
            fontFace: "Arial",
            color: THEME.primary,
            bold: true,
            align: "left"
          });

          navSlide.addText(
           `This table contains ${columns.length} columns which have been split across multiple slides for better readability.`,
            {
              x: 0.5,
              y: 1.3,
              w: 8.5,
              fontSize: 14,
              fontFace: "Arial",
              color: THEME.text,
              wrap: true
            }
          );

          const columnsPerSlide = 8;
          const totalColumnSlides = Math.ceil(columns.length / columnsPerSlide);

          let columnDistText = "Column groups:\n";
          for (let i = 0; i < totalColumnSlides; i++) {
            const startCol = i * columnsPerSlide;
            const endCol = Math.min(startCol + columnsPerSlide, columns.length);
            columnDistText += `• Slide ${i + 1}: Columns ${startCol + 1}-${endCol} (${columns.slice(startCol, endCol).join(", ")})\n`;
          }

          navSlide.addText(columnDistText, {
            x: 0.5,
            y: 2.0,
            w: 8.5,
            h: 4.0,
            fontSize: 12,
            fontFace: "Arial",
            color: THEME.text,
            wrap: true,
            breakLine: true,
            valign: "top"
          });

          for (let colSlideIndex = 0; colSlideIndex < totalColumnSlides; colSlideIndex++) {
            const startCol = colSlideIndex * columnsPerSlide;
            const endCol = Math.min(startCol + columnsPerSlide, columns.length);
            const currentColumnSet = columns.slice(startCol, endCol);

            const partialTableHeader = currentColumnSet.map(col => ({
              text: col,
              fontFace: "Arial",
              bold: true,
              fill: THEME.headerBackground,
              color: THEME.primary,
              fontSize: 11,
            }));

            const rowsPerSlide = Math.min(15, dataToDisplay.length);
            const rowSlidesNeeded = Math.ceil(dataToDisplay.length / rowsPerSlide);

            for (let rowSlideIndex = 0; rowSlideIndex < rowSlidesNeeded; rowSlideIndex++) {
              const startRow = rowSlideIndex * rowsPerSlide;
              const endRow = Math.min(startRow + rowsPerSlide, dataToDisplay.length);

              const currentRows = dataToDisplay.slice(startRow, endRow).map(row =>
                row.slice(startCol, endCol).map(cell => ({
                  text: String(cell || ''),
                  fontFace: "Arial",
                  fontSize: 10,
                  color: THEME.text
                }))
              );

              let tableSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

              tableSlide.addText(
                `Table Data - Columns ${startCol + 1} to ${endCol} of ${columns.length}`,
                {
                  x: 0.5,
                  y: 0.5,
                  fontSize: 18,
                  fontFace: "Arial",
                  color: THEME.primary,
                  bold: true,
                  align: "left"
                }
              );

              tableSlide.addText(
                `Column Group ${colSlideIndex + 1}/${totalColumnSlides} • Rows ${startRow + 1}-${endRow} of ${dataToDisplay.length}`,
                {
                  x: 0.5,
                  y: 1.0,
                  fontSize: 14,
                  fontFace: "Arial",
                  color: THEME.secondary
                }
              );

              const formattedData = [partialTableHeader, ...currentRows];

              const availableWidth = 8.5;
              const colWidth = availableWidth / currentColumnSet.length;

              tableSlide.addTable(formattedData, {
                x: 0.5,
                y: 1.4,
                w: availableWidth,
                border: { pt: 0.5, color: "CFCFCF" },
                colW: currentColumnSet.map(() => colWidth),
                rowH: Array(formattedData.length).fill(0.3),
                fill: { color: "FFFFFF" },
                valign: "middle",
                align: "center",
                fontSize: 10,
                autoPage: true
              });

              let navText = "";

              if (rowSlideIndex < rowSlidesNeeded - 1) {
                navText += "• More rows on next slide";
              }

              if (colSlideIndex < totalColumnSlides - 1) {
                if (navText) navText += " • ";
                navText += "More columns on following slides";
              }

              if (navText) {
                tableSlide.addText(navText, {
                  x: 0.5,
                  y: 6.5,
                  fontSize: 10,
                  fontFace: "Arial",
                  italic: true,
                  color: "666666"
                });
              }
            }
          }
        } else {
          const rowsPerSlide = Math.max(10, Math.min(10, Math.floor(20 / columns.length)));
          const totalSlides = Math.ceil(dataToDisplay.length / rowsPerSlide);

          for (let slideIndex = 0; slideIndex < totalSlides; slideIndex++) {
            const startRow = slideIndex * rowsPerSlide;
            const endRow = Math.min(startRow + rowsPerSlide, dataToDisplay.length);

            let tableSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

            tableSlide.addText(`Table Data (${slideIndex + 1}/${totalSlides})`, {
              x: 0.5,
              y: 0.7,
              fontSize: 20,
              fontFace: "Arial",
              color: THEME.primary,
              bold: true,
              align: "left"
            });

            const currentRows = dataToDisplay.slice(startRow, endRow).map(row =>
              row.map(cell => ({
                text: String(cell || ''),
                fontFace: "Arial",
                fontSize: 10,
                color: THEME.text
              }))
            );

            const formattedData = [tableHeader, ...currentRows];

            tableSlide.addTable(formattedData, {
              x: 0.5,
              y: 1.3,
              w: 8.5,
              border: { pt: 0.5, color: "CFCFCF" },
              colW: columns.map(() => 8.5 / columns.length),
              rowH: Array(formattedData.length).fill(0.3),
              fill: { color: "FFFFFF" },
              valign: "middle"
            });

            let rowInfoText = "";
            if (tableRowOption === 'all') {
              rowInfoText = `Showing rows ${startRow + 1} to ${endRow} of ${dataToDisplay.length} total rows`;
            } else {
              rowInfoText = `Showing rows ${startRow + 1} to ${endRow} of 20 ${runResult.table.data.length > 20 ? `(limited from ${runResult.table.data.length} total rows)` : ''}`;
            }

            tableSlide.addText(rowInfoText, {
              x: 0.5,
              y: 6.5,
              fontSize: 10,
              fontFace: "Arial",
              italic: true,
              color: "666666",
            });
          }
        }
      } catch (error) {
        console.error("Error creating table slides:", error);
        const errorSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        errorSlide.addText(`Could not display table data: ${errorMessage}`, {
          x: 0.5,
          y: 2.0,
          fontSize: 12,
          fontFace: "Arial",
          color: "FF0000",
        });
      }
    }

    if (runResult?.charts && runResult.charts.length > 0) {
      const chartContainers = document.querySelectorAll('.chart-container');
      runResult.charts.forEach((chart, index) => {
        let slide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

        slide.addText(chart.chart_type.toUpperCase() + " Chart", {
          x: 0.5,
          y: 0.7,
          fontSize: 20,
          fontFace: "Arial",
          color: THEME.primary,
          bold: true,
          align: "left"
        });

        if (chartContainers[index]) {
          const canvas = chartContainers[index].querySelector('canvas');
          if (canvas) {
            let imgData = canvas.toDataURL("image/png", 1.0);
            slide.addImage({ data: imgData, x: 0.5, y: 1.3, w: 4.5, h: 3.5 });
          }
        }

        if (chart.insight && chart.insight.length) {
          slide.addText("Key Insights:", {
            x: 5.5,
            y: 1.3,
            fontSize: 14,
            fontFace: "Arial",
            color: THEME.primary,
            bold: true,
          });

          const maxInsightsOnSlide = Math.min(8, chart.insight.length);

          for (let i = 0; i < maxInsightsOnSlide; i++) {
            let insightText = chart.insight[i];
            if (insightText.length > 80) {
              insightText = insightText.substring(0, 77) + '...';
            }

            slide.addText(insightText, {
              x: 5.5,
              y: 1.7 + (i * 0.4),
              w: 3.5,
              h: 0.35,
              fontSize: 11,
              fontFace: "Arial",
              color: THEME.text,
              bullet: { type: "bullet" },
              wrap: true,
              breakLine: true
            });
          }

          if (chart.insight.length > maxInsightsOnSlide) {
            slide.addText(`+ ${chart.insight.length - maxInsightsOnSlide} more insights`, {
              x: 5.5,
              y: 1.7 + (maxInsightsOnSlide * 0.4),
              fontSize: 10,
              fontFace: "Arial",
              italic: true,
              color: THEME.secondary,
            });

            const remainingInsights = chart.insight.slice(maxInsightsOnSlide);
            const insightsPerAdditionalSlide = 12;
            const additionalSlidesNeeded = Math.ceil(remainingInsights.length / insightsPerAdditionalSlide);

            for (let slideIdx = 0; slideIdx < additionalSlidesNeeded; slideIdx++) {
              const insightStartIdx = slideIdx * insightsPerAdditionalSlide;
              const insightEndIdx = Math.min(insightStartIdx + insightsPerAdditionalSlide, remainingInsights.length);
              const currentInsights = remainingInsights.slice(insightStartIdx, insightEndIdx);

              const additionalSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

              additionalSlide.addText(`${chart.chart_type.toUpperCase()} Chart - Additional Insights (${slideIdx + 1}/${additionalSlidesNeeded})`, {
                x: 0.5,
                y: 0.7,
                fontSize: 20,
                fontFace: "Arial",
                color: THEME.primary,
                bold: true,
                align: "left"
              });

              currentInsights.forEach((insight, idx) => {
                additionalSlide.addText(insight, {
                  x: 0.5,
                  y: 1.3 + (idx * 0.4),
                  w: 8.5,
                  h: 0.35,
                  fontSize: 12,
                  fontFace: "Arial",
                  color: THEME.text,
                  bullet: { type: "bullet" },
                  wrap: true,
                  breakLine: true
                });
              });
            }
          }
        }
      });
    }

    // Return as blob instead of downloading
    const blob = await ppt.write({ outputType: 'blob' }) as Blob;
    return blob;
  } catch (error) {
    console.error("An error occurred:", error);
    throw error;
  }
};


  const sendViaEmail = async (includeTable: boolean | undefined, tableOption: string | undefined) => {
  // Show loading toast
  const toastId = toast.loading('Preparing email...', {
    position: "top-right"
  });

  try {
    const sendButton = document.getElementById('sendEmailBtn');
    if (sendButton) {
      sendButton.textContent = 'Sending...';
      (sendButton as HTMLButtonElement).disabled = true;
    }

    // Update loading message
    toast.update(toastId, {
      render: 'Generating PowerPoint presentation...',
      type: 'info',
      isLoading: true
    });

    // Generate PPT blob
    const pptBlob = await generatePPTBlob(includeTable, tableOption);
    
    // Update loading message
    toast.update(toastId, {
      render: 'Processing attachment...',
      type: 'info',
      isLoading: true
    });

    // Convert blob to base64
    const reader = new FileReader();
    const pptBase64 = await new Promise<string>((resolve, reject) => {
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(pptBlob);
    });

    // Update loading message
    toast.update(toastId, {
      render: 'Sending email...',
      type: 'info',
      isLoading: true
    });

    // Send to API
    const response = await fetch('/api/send-report-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recipientEmail: emailData.email,
        subject: emailData.subject || 'Data Analysis Report',
        message: emailData.message,
        reportType: includeTable ? 'complete' : 'charts-only',
        tableOption: tableOption || 'limited',
        pptBase64: pptBase64,
      }),
    });

    const result = await response.json();

    if (response.ok) {
      // Success toast
      toast.update(toastId, {
        render: '✅ Email sent successfully with PPT attached!',
        type: 'success',
        isLoading: false,
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });

      setShowEmailModal(false);
      setShowDownloadModal(false);
      setEmailData({ email: '', subject: '', message: '', tableOption: 'limited', reportType: '' });
    } else {
      throw new Error(result.message || 'Failed to send email');
    }
  } catch (error) {
    console.error('Error sending email:', error);
    
    // Error toast
    toast.update(toastId, {
      render: error instanceof Error ? `❌ ${error.message} `: `'❌ Failed to send email. Please try again.'`,
      type: 'error',
      isLoading: false,
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  } finally {
    const sendButton = document.getElementById('sendEmailBtn');
    if (sendButton) {
      sendButton.textContent = 'Send Email';
      (sendButton as HTMLButtonElement).disabled = false;
    }
  }
};



  // Add mainBoardId definition (replace with actual logic as needed)
  const mainBoardId = searchParams.get("main_board_id") || ""; // or set a default/fallback value
  //view prompt button
  const handlePromptClick = (prompt: Prompt) => {
    setNewPromptName(prompt.prompt_text);
    setShowPromptsModal(false);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleViewPromptsClick = () => {
    setShowPromptsModal(true);
  };

  const handleClosePromptsModal = () => {
    setSearchTerm('');
    setShowPromptsModal(false);
    setCurrentPromptIndex(0);
  };

  // Open comment modal for a specific prompt
  const handleCommentClick = (promptId: string) => {
    setCurrentPromptId(promptId);
    setIsCommentOpen(true);
    setEditingCommentId(null);
    setCommentText('');
  };

  // Close comment modal
  const handleCloseComment = () => {
    setIsCommentOpen(false);
    setCommentText('');
    setEditingCommentId(null);
  };

  // Get comments for current prompt
  const getCurrentPromptComments = () => {
    if (!currentPromptId) return [];
    return commentsMap[currentPromptId] || [];
  };



  // Handle saving a comment
  const handleSaveComment = (e: React.FormEvent) => {
    e.preventDefault();

    if (!commentText.trim() || !currentPromptId) return;

    if (editingCommentId !== null) {
      // Update existing comment
      setCommentsMap(prev => {
        const updatedComments = (prev[currentPromptId] || []).map(comment =>
          comment.id === editingCommentId
            ? { ...comment, text: commentText, editedAt: new Date() }
            : comment
        );

        return {
          ...prev,
          [currentPromptId]: updatedComments
        };
      });

      setEditingCommentId(null);
    } else {
      // Add new comment
      const newComment = {
        id: Date.now(),
        text: commentText,
        createdAt: new Date(),
        editedAt: null
      };

      setCommentsMap(prev => ({
        ...prev,
        [currentPromptId]: [...(prev[currentPromptId] || []), newComment]
      }));
    }

    // Clear the form
    setCommentText('');
  };


  // Handle editing a comment
  const handleEditComment = (commentId: number) => {
    if (!currentPromptId) return;

    const commentToEdit = commentsMap[currentPromptId]?.find(comment => comment.id === commentId);
    if (commentToEdit) {
      setCommentText(commentToEdit.text);
      setEditingCommentId(commentId);
    }
  };

  // Handle deleting a comment
  const handleDeleteComment = (commentId: number) => {
    if (!currentPromptId) return;

    setCommentsMap(prev => {
      const filteredComments = (prev[currentPromptId] || []).filter(
        comment => comment.id !== commentId
      );

      return {
        ...prev,
        [currentPromptId]: filteredComments
      };
    });
  };

  // Format date for display
  const formatDate = (date: Date | string | number) => {
    if (!date) return '';
    return new Date(date).toLocaleString();
  };

  // Get comment count for a specific prompt
  const getCommentCount = (promptId: string): number => {
    return commentsMap[promptId]?.length || 0;
  };



  // Toggle dropdown
  const handleToggleDropdown = (id: SetStateAction<string | null>) => {
    setExpandedRow(prev => (prev === id ? null : id as string));
    setIsOpen(!isOpen);
  };

  // const toggleDropdowns = (rowId: string | boolean | ((prevState: boolean) => boolean)) => {
  //   setIsDropdownOpenn(isDropdownOpenn === rowId ? null : rowId as string);
  // };

  const [items, setItems] = useState<Item[]>([]);
  const [newItemMode, setNewItemMode] = useState<boolean>(false);
  const [isNewItemDropdownOpen, setIsNewItemDropdownOpen] = useState<boolean>(false);


  const [dropdownRows, setDropdownRows] = useState<{ key: string; value: string }[]>([
    { key: '', value: '' },
  ]);

  const handleAddDropdownRow = () => {
    setDropdownRows([...dropdownRows, { key: '', value: '' }]);
  };

  const handleDropdownInputChange = (index: number, field: 'key' | 'value', value: string) => {
    const updatedRows = [...dropdownRows];
    updatedRows[index][field] = value; // Now TypeScript knows field is either 'key' or 'value'
    setDropdownRows(updatedRows);
  };

  const handleDeleteDropdownItem = (index: number) => {
    const updatedRows = dropdownRows.filter((_, i) => i !== index);
    setDropdownRows(updatedRows);
  };

  const handleEditDropdownItem = (index: number) => {
    // Logic to handle editing the dropdown row
    console.log("Editing dropdown row at index:", index);
    // Example: Enable edit mode for the row or open a modal
  };

  // Mock functions for UI demonstration - these will be replaced with backend calls
  const handleAddItem = () => {
    // This will be replaced with your backend implementation
    setNewItemMode(false);
  };

  const handleEditItem = (id: number) => {
    // This will be replaced with your backend implementation
    console.log(`Edit item with id: ${id}`);
  };

  const handleSaveItem = (id: number) => {
    // This will be replaced with your backend implementation
    console.log(`Save item with id: ${id}`);
  };

  const handleDeleteItem = (id: number) => {
    // This will be replaced with your backend implementation
    console.log(`Delete item with id: ${id}`);
  };





  const getPieData = (chartData: ChartData) => {
    if (!chartData || !chartData.data_format) {
      console.log("No chart data found.");
      return {
        labels: [],
        datasets: [{ data: [], backgroundColor: [] }],
      };
    }

    const { labels, values } = chartData.data_format;

    return {
      labels,
      datasets: [
        {
          data: values as number[], // Ensure values is treated as an array of numbers
          backgroundColor: labels.map(() => getRandomColor()),
        },
      ],
    };
  };

  const getChartData = (chartData: ChartData, type: "bar" | "line") => {
    if (!chartData || !chartData.data_format) {
      console.log("No chart data found.");
      return {
        labels: [],
        datasets: [],
      };
    }

    const { labels, categories, values } = chartData.data_format;

    return {
      labels,
      datasets: (categories || []).map((category, index) => ({
        label: category,
        data: (values as number[][]).map((value) => value[index]), // Ensure values is treated as a 2D array
        backgroundColor: getRandomColor(),
      })),
    };
  };


  const getRandomColor = () => {
    const hue = Math.floor(Math.random() * 360);
    return hsl(hue, 70, 60);
  };

  // const onDrop = (acceptedFiles: SetStateAction<File | null>[]) => {
  //   // Handle file drop
  //   setSelectedFile(acceptedFiles[0]); // You can handle multiple files as well
  //   };

  const handleeOpenModal = () => {
    setIsModallOpen(true);
    setEditRow(null); // Reset editRow when opening modal for new entry
    setFormData({ tableName: "", tableDescription: "" }); // Reset form data
  };


  const handleeCloseModal = () => {
    setIsModallOpen(false);
    setEditRow(null); // Reset editRow
    setFormData({ tableName: "", tableDescription: "" }); // Reset the form
  };


  const downloadExcel = () => {
    if (!runResult?.table || runResult.table.data.length === 0) {
      alert("No data to download.");
      return;
    }

    // Create a worksheet
    const ws = XLSX.utils.aoa_to_sheet([runResult.table.columns, ...runResult.table.data]);

    // Create a workbook and add the worksheet
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Table Data");

    // Write the workbook and trigger download
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "table_data.xlsx");
  };


  // IMPLEMENT THIS DIRECTLY INSTEAD OF USING PREVIOUS SOLUTIONS


  // The problem is likely in how event listeners are attached or the modal is created.
  // This is a simpler implementation that should work reliably.

  // This is your existing PPT download function, modified to work with React
  // This is your fixed PPT download function with clean prompt handling
  const downloadPPT = (includeTableData = true, tableRowOption = 'limited') => {
    console.log(`Downloading PPT with includeTableData=${includeTableData}, tableOption=${tableRowOption}`);

    try {
      // Create PptxGenJS instance
      let ppt = new PptxGenJS();

      // Set presentation properties for metadata
      ppt.author = "Data Analysis Tool";
      ppt.company = "Your Company Name";
      ppt.subject = "Data Analysis Results";
      ppt.title = "Insight Analysis Report";

      // Define a professional theme color scheme
      const THEME = {
        primary: "2B579A", // Dark blue
        secondary: "4472C4", // Accent blue
        accent1: "ED7D31", // Orange
        accent2: "70AD47", // Green
        accent3: "5B9BD5", // Light blue
        background: "FFFFFF", // White
        text: "2F3542", // Dark gray
        headerBackground: "F2F2F2" // Light gray
      };

      // Define slide masters
      ppt.defineSlideMaster({
        title: "MASTER_SLIDE",
        background: { color: THEME.background },
        margin: [0.5, 0.25, 0.5, 0.25],
        slideNumber: { x: 0.5, y: "95%", fontFace: "Arial", fontSize: 8, color: "666666" },
        objects: [
          { rect: { x: 0, y: 0, w: "100%", h: 0.6, fill: { color: THEME.primary } } },
          { rect: { x: 0, y: "97%", w: "100%", h: 0.2, fill: { color: THEME.primary } } }
        ]
      });

      ppt.defineSlideMaster({
        title: "CLEAN_MASTER_SLIDE",
        background: { color: THEME.background },
        margin: [0.5, 0.25, 0.5, 0.25],
        slideNumber: { x: 0.5, y: "95%", fontFace: "Arial", fontSize: 8, color: "666666" }
      });

      // Helper function to clean and extract actual user prompts/queries
      const cleanPromptText = (text: string) => {
        if (!text) return '';

        // Remove analysis plans, methodology sections, and other non-prompt content
        const cleaningPatterns = [
          /### \d+\.\s*\*\*.*?\*\*[\s\S]*?(?=###|\n\n|$)/g, // Remove ### sections with methodology
          /### \*\*.*?\*\*[\s\S]*?(?=###|\n\n|$)/g, // Remove ### sections
          /To analyze.*?(?=What is|How does|What are|\n\n|$)/g, // Remove "To analyze..." explanations
          /Here's a detailed plan:[\s\S]*?(?=What is|How does|What are|\n\n|$)/g, // Remove detailed plans
          /\*\*Expected Outcome\*\*[\s\S]*$/g, // Remove expected outcome sections
          /\*\*Execution Steps\*\*[\s\S]*$/g, // Remove execution steps
          /By following this approach[\s\S]*$/g, // Remove methodology conclusions
          /- The dataset contains[\s\S]*?(?=What is|How does|What are|\n\n|$)/g // Remove dataset descriptions
        ];

        let cleaned = text;
        cleaningPatterns.forEach(pattern => {
          cleaned = cleaned.replace(pattern, '');
        });

        // Extract only question-like prompts (starting with What, How, etc.)
        const questionPattern = /(What is|What are|How does|How many|Which|Where|When|Why|Display|Show|Calculate|Find|Analyze|List)[^?]*\?/gi;
        const questions = cleaned.match(questionPattern);

        if (questions && questions.length > 0) {
          return questions.join('\n\n');
        }

        // If no questions found, try to extract simple prompts (first sentence or line)
        const lines = cleaned.split('\n').filter(line => line.trim().length > 0);
        const firstMeaningfulLine = lines.find(line =>
          line.trim().length > 10 &&
          !line.includes('###') &&
          !line.toLowerCase().includes('analysis') &&
          !line.toLowerCase().includes('approach') &&
          !line.toLowerCase().includes('methodology')
        );

        return firstMeaningfulLine || cleaned.substring(0, 200).trim();
      };

      // Helper function to split text across slides
      const addTextAcrossSlides = (text: string | string[], title: string, options = {}) => {
        const maxCharsPerSlide = 800;

        if (!text || (Array.isArray(text) ? text.length === 0 : text.length === 0)) return;

        // Split text into chunks
        const textChunks = [];
        let currentText = Array.isArray(text) ? text.join("\n") : String(text);

        while (currentText.length > 0) {
          if (currentText.length <= maxCharsPerSlide) {
            textChunks.push(currentText);
            break;
          }

          let breakPoint = currentText.lastIndexOf('\n', maxCharsPerSlide);
          if (breakPoint === -1 || breakPoint < maxCharsPerSlide * 0.5) {
            breakPoint = currentText.lastIndexOf('. ', maxCharsPerSlide);
            if (breakPoint === -1 || breakPoint < maxCharsPerSlide * 0.4) {
              breakPoint = currentText.lastIndexOf(' ', maxCharsPerSlide);
            }
          }

          if (breakPoint === -1) breakPoint = maxCharsPerSlide;

          textChunks.push(currentText.substring(0, breakPoint));
          currentText = currentText.substring(breakPoint).trim();
        }

        // Create slides for each chunk
        const totalSlides = textChunks.length;
        textChunks.forEach((chunk, index) => {
          const slide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

          slide.addText(`${title}${totalSlides > 1 ? ` (${index + 1}/${totalSlides})` : ''}`, {
            x: 0.5,
            y: 0.7,
            fontSize: 20,
            fontFace: "Arial",
            color: THEME.primary,
            bold: true,
            align: "left"
          });

          slide.addText(chunk, {
            x: 0.5,
            y: 1.3,
            w: 8.5,
            h: 5.0,
            fontSize: 13,
            fontFace: "Arial",
            color: THEME.text,
            wrap: true,
            breakLine: true,
            valign: "top",
            lineSpacing: 16,
            ...options
          });

          if (index < totalSlides - 1) {
            slide.addText("Continued on next slide...", {
              x: 0.5,
              y: 6.5,
              fontSize: 10,
              fontFace: "Arial",
              italic: true,
              color: "666666",
            });
          }
        });
      };

      // Title slide
      const titleSlide = ppt.addSlide({ masterName: "MASTER_SLIDE" });
      titleSlide.addText("Insights Analysis Report", {
        x: 0.5,
        y: 2.0,
        fontFace: "Arial",
        fontSize: 36,
        color: THEME.primary,
        bold: true,
        align: "center"
      });

      titleSlide.addText("Generated on " + new Date().toLocaleDateString(), {
        x: 0.5,
        y: 3.0,
        fontFace: "Arial",
        fontSize: 18,
        color: THEME.text,
        align: "center"
      });

      // Add ONLY the current prompt that generated this result
      // Option 1: If you have a currentPrompt variable that contains the executed prompt
      if (runResult?.prompt_text) {
        const cleanedPrompt = cleanPromptText(runResult.prompt_text);
        if (cleanedPrompt && cleanedPrompt.trim().length > 0) {
          addTextAcrossSlides(cleanedPrompt, "Prompt Text");
        }
      }
      // Option 2: If you need to get it from runResult or another source
      // else if (typeof selectedPrompt !== 'undefined' && selectedPrompt) {
      //   const cleanedPrompt = cleanPromptText(selectedPrompt);
      //   if (cleanedPrompt && cleanedPrompt.trim().length > 0) {
      //     addTextAcrossSlides(cleanedPrompt, "Prompt Text");
      //   }
      // }
      // Option 3: If you store the current prompt in a different variable
      // else if (typeof selectedPrompt !== 'undefined' && selectedPrompt) {
      //   const cleanedPrompt = cleanPromptText(selectedPrompt);
      //   if (cleanedPrompt && cleanedPrompt.trim().length > 0) {
      //     addTextAcrossSlides(cleanedPrompt, "Prompt Text");
      //   }
      // }
      // Option 4: Get the most recent prompt from the prompts array (if it's ordered by execution time)
      // else if (typeof prompts !== 'undefined' && prompts.length > 0) {
      //   // Get the last prompt (most recently executed)
      //   const mostRecentPrompt = prompts[prompts.length - 1];
      //   const cleanedPrompt = cleanPromptText(mostRecentPrompt.prompt_text);
      //   if (cleanedPrompt && cleanedPrompt.trim().length > 0) {
      //     addTextAcrossSlides(cleanedPrompt, "Prompt Text");
      //   }
      // }

      // Rest of your existing code for table data slides...
      // Add table data slides (only if includeTableData is true)
      if (includeTableData && runResult?.table && runResult.table.data.length > 0) {
        try {
          // Get columns from runResult.table
          const columns = runResult.table.columns;

          // Prepare table header with styling
          const tableHeader = columns.map(col => ({
            text: col,
            fontFace: "Arial",
            bold: true,
            fill: THEME.headerBackground,
            color: THEME.primary,
            fontSize: 11,
          }));

          // IMPORTANT: Determine data to display based on the tableRowOption
          let dataToDisplay;
          if (tableRowOption === 'all') {
            console.log(`Using ALL ${runResult.table.data.length} rows from data`);
            dataToDisplay = runResult.table.data;
          } else {
            // Use limited data (default 20 rows)
            const limitRows = Math.min(20, runResult.table.data.length);
            console.log(`Using LIMITED ${limitRows} rows from data`);
            dataToDisplay = runResult.table.data.slice(0, limitRows);
          }

          // Check if we need to use horizontal column splitting
          const COLUMNS_PER_SLIDE_THRESHOLD = 8; // Adjust this threshold as needed

          if (columns.length > COLUMNS_PER_SLIDE_THRESHOLD) {
            // We have many columns, use horizontal splitting approach
            console.log(`Table has ${columns.length} columns, using horizontal splitting`);

            // First, add a column navigator slide
            const navSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

            navSlide.addText("Table Data Overview", {
              x: 0.5,
              y: 0.7,
              fontSize: 20,
              fontFace: "Arial",
              color: THEME.primary,
              bold: true,
              align: "left"
            });

            navSlide.addText(
              `This table contains ${columns.length} columns and has been organized across multiple slides for better readability.`,
              {
                x: 0.5,
                y: 1.3,
                w: 8.5,
                fontSize: 14,
                fontFace: "Arial",
                color: THEME.text,
                wrap: true
              }
            );

            // Determine how many columns to show per slide
            const columnsPerSlide = 8; // Adjust based on readability
            const totalColumnSlides = Math.ceil(columns.length / columnsPerSlide);

            // Show column distribution in a cleaner format
            let columnDistText = `Data is organized as follows:\n\n`;
            for (let i = 0; i < totalColumnSlides; i++) {
              const startCol = i * columnsPerSlide;
              const endCol = Math.min(startCol + columnsPerSlide, columns.length);
              columnDistText += `• Slide ${i + 1}: Columns ${startCol + 1}-${endCol}\n`;
            }

            navSlide.addText(columnDistText, {
              x: 0.5,
              y: 2.0,
              w: 8.5,
              h: 4.0,
              fontSize: 12,
              fontFace: "Arial",
              color: THEME.text,
              wrap: true,
              breakLine: true,
              valign: "top"
            });

            // Create slides for each column group
            for (let colSlideIndex = 0; colSlideIndex < totalColumnSlides; colSlideIndex++) {
              // Calculate column range for this slide
              const startCol = colSlideIndex * columnsPerSlide;
              const endCol = Math.min(startCol + columnsPerSlide, columns.length);
              const currentColumnSet = columns.slice(startCol, endCol);

              // Get table header for this subset of columns
              const partialTableHeader = currentColumnSet.map(col => ({
                text: col,
                fontFace: "Arial",
                bold: true,
                fill: THEME.headerBackground,
                color: THEME.primary,
                fontSize: 11,
              }));

              // Determine rows per slide - can fit more rows with fewer columns
              const rowsPerSlide = Math.min(15, dataToDisplay.length);

              // Calculate number of row slides needed for this column group
              const rowSlidesNeeded = Math.ceil(dataToDisplay.length / rowsPerSlide);

              // Create slides for each row chunk
              for (let rowSlideIndex = 0; rowSlideIndex < rowSlidesNeeded; rowSlideIndex++) {
                const startRow = rowSlideIndex * rowsPerSlide;
                const endRow = Math.min(startRow + rowsPerSlide, dataToDisplay.length);

                // Format current chunk of data for only these columns
                const currentRows = dataToDisplay.slice(startRow, endRow).map(row =>
                  row.slice(startCol, endCol).map(cell => ({
                    text: String(cell || ''), // Convert to string to handle non-string data
                    fontFace: "Arial",
                    fontSize: 10,
                    color: THEME.text
                  }))
                );

                // Create slide
                let tableSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

                // Add title showing which part of the table this is
                tableSlide.addText(
                  `Table Data - Columns ${startCol + 1}-${endCol}`,
                  {
                    x: 0.5,
                    y: 0.5,
                    fontSize: 18,
                    fontFace: "Arial",
                    color: THEME.primary,
                    bold: true,
                    align: "left"
                  }
                );

                // Add subtitle showing row range
                tableSlide.addText(
                  `Rows ${startRow + 1}-${endRow} of ${dataToDisplay.length}`,
                  {
                    x: 0.5,
                    y: 1.0,
                    fontSize: 14,
                    fontFace: "Arial",
                    color: THEME.secondary
                  }
                );

                // Combine header with data
                const formattedData = [partialTableHeader, ...currentRows];

                // Calculate optimal column widths for this subset
                const availableWidth = 8.5;
                const colWidth = availableWidth / currentColumnSet.length;

                // Add table to slide with properly sized columns
                tableSlide.addTable(formattedData, {
                  x: 0.5,
                  y: 1.4,
                  w: availableWidth,
                  border: { pt: 0.5, color: "CFCFCF" },
                  colW: currentColumnSet.map(() => colWidth), // Proper width for visible columns
                  rowH: Array(formattedData.length).fill(0.3),
                  fill: { color: "FFFFFF" },
                  valign: "middle",
                  align: "center", // Center alignment for better readability
                  fontSize: 10,
                  autoPage: true // Automatically paginate table rows if needed
                });

                // Add navigation hints
                let navText = "";

                if (rowSlideIndex < rowSlidesNeeded - 1) {
                  navText += "• More rows on next slide";
                }

                if (colSlideIndex < totalColumnSlides - 1) {
                  if (navText) navText += " • ";
                  navText += "More columns on following slides";
                }

                if (navText) {
                  tableSlide.addText(navText, {
                    x: 0.5,
                    y: 6.5,
                    fontSize: 10,
                    fontFace: "Arial",
                    italic: true,
                    color: "666666"
                  });
                }
              }
            }
          } else {
            // For tables with fewer columns, use the original row-based pagination approach
            // Determine rows per slide based on number of columns
            const rowsPerSlide = Math.max(10, Math.min(10, Math.floor(20 / columns.length)));

            // Calculate number of slides needed for rows
            const totalSlides = Math.ceil(dataToDisplay.length / rowsPerSlide);

            // Create a slide for each chunk of data
            for (let slideIndex = 0; slideIndex < totalSlides; slideIndex++) {
              const startRow = slideIndex * rowsPerSlide;
              const endRow = Math.min(startRow + rowsPerSlide, dataToDisplay.length);

              let tableSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

              // Add descriptive title with pagination info
              tableSlide.addText(`Table Data (${slideIndex + 1}/${totalSlides})`, {
                x: 0.5,
                y: 0.7,
                fontSize: 20,
                fontFace: "Arial",
                color: THEME.primary,
                bold: true,
                align: "left"
              });

              // Format current chunk of data
              const currentRows = dataToDisplay.slice(startRow, endRow).map(row =>
                row.map(cell => ({
                  text: String(cell || ''), // Convert to string to handle non-string data
                  fontFace: "Arial",
                  fontSize: 10,
                  color: THEME.text
                }))
              );

              // Combine header with data
              const formattedData = [tableHeader, ...currentRows];

              // Add table to slide
              tableSlide.addTable(formattedData, {
                x: 0.5,
                y: 1.3,
                w: 8.5,
                border: { pt: 0.5, color: "CFCFCF" },
                colW: columns.map(() => 8.5 / columns.length), // Distribute width evenly
                rowH: Array(formattedData.length).fill(0.3),
                fill: { color: "FFFFFF" },
                valign: "middle"
              });

              // Add navigation info with appropriate message based on the option
              let rowInfoText = "";
              if (tableRowOption === 'all') {
                rowInfoText = `Showing rows ${startRow + 1} to ${endRow} of ${dataToDisplay.length} total rows`;
              } else {
                rowInfoText = `Showing rows ${startRow + 1} to ${endRow} of 20 ${runResult.table.data.length > 20 ? `(limited from ${runResult.table.data.length} total rows)` : ''}`;
              }

              tableSlide.addText(rowInfoText, {
                x: 0.5,
                y: 6.5,
                fontSize: 10,
                fontFace: "Arial",
                italic: true,
                color: "666666",
              });
            }
          }
        } catch (error) {
          console.error("Error creating table slides:", error);
          const errorSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          errorSlide.addText(`Could not display table data: ${errorMessage}`, {
            x: 0.5,
            y: 2.0,
            fontSize: 12,
            fontFace: "Arial",
            color: "FF0000",
          });
        }
      }

      // Add chart slides if available
      if (runResult?.charts && runResult.charts.length > 0) {
        const chartContainers = document.querySelectorAll('.chart-container');
        runResult.charts.forEach((chart, index) => {
          let slide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

          // Add chart title
          slide.addText(chart.chart_type.toUpperCase() + " Chart", {
            x: 0.5,
            y: 0.7,
            fontSize: 20,
            fontFace: "Arial",
            color: THEME.primary,
            bold: true,
            align: "left"
          });

          // Make chart image smaller to leave room for insights
          if (chartContainers[index]) {
            const canvas = chartContainers[index].querySelector('canvas');
            if (canvas) {
              let imgData = canvas.toDataURL("image/png", 1.0);
              // Position chart on the left side, reduce width
              slide.addImage({ data: imgData, x: 0.5, y: 1.3, w: 4.5, h: 3.5 });
            }
          }

          // Add insights beside the chart (on the right side)
          if (chart.insight && chart.insight.length) {
            // Add title for insights section
            slide.addText("Key Insights:", {
              x: 5.5, // Position to the right of chart
              y: 1.3,
              fontSize: 14,
              fontFace: "Arial",
              color: THEME.primary,
              bold: true,
            });

            // Calculate maximum insights that can fit
            const maxInsightsOnSlide = Math.min(8, chart.insight.length);

            // Add insights as a group with shorter height
            for (let i = 0; i < maxInsightsOnSlide; i++) {
              // Truncate long insights to prevent overflow
              let insightText = chart.insight[i];
              if (insightText.length > 80) {
                insightText = insightText.substring(0, 77) + '...';
              }

              slide.addText(insightText, {
                x: 5.5,
                y: 1.7 + (i * 0.4), // More compact spacing
                w: 3.5, // Fixed width to prevent overflow
                h: 0.35, // Fixed height
                fontSize: 11, // Smaller font size
                fontFace: "Arial",
                color: THEME.text,
                bullet: { type: "bullet" },
                wrap: true, // Enable text wrapping
                breakLine: true // Break long lines
              });
            }

            // If there are too many insights to fit, add pagination
            if (chart.insight.length > maxInsightsOnSlide) {
              slide.addText(`+ ${chart.insight.length - maxInsightsOnSlide} more insights`, {
                x: 5.5,
                y: 1.7 + (maxInsightsOnSlide * 0.4),
                fontSize: 10,
                fontFace: "Arial",
                italic: true,
                color: THEME.secondary,
              });

              // Create additional slides for remaining insights
              const remainingInsights = chart.insight.slice(maxInsightsOnSlide);
              const insightsPerAdditionalSlide = 12; // More insights on dedicated slides
              const additionalSlidesNeeded = Math.ceil(remainingInsights.length / insightsPerAdditionalSlide);

              for (let slideIdx = 0; slideIdx < additionalSlidesNeeded; slideIdx++) {
                const insightStartIdx = slideIdx * insightsPerAdditionalSlide;
                const insightEndIdx = Math.min(insightStartIdx + insightsPerAdditionalSlide, remainingInsights.length);
                const currentInsights = remainingInsights.slice(insightStartIdx, insightEndIdx);

                const additionalSlide = ppt.addSlide({ masterName: "CLEAN_MASTER_SLIDE" });

                additionalSlide.addText(`${chart.chart_type.toUpperCase()} Chart - Additional Insights (${slideIdx + 1}/${additionalSlidesNeeded})`, {
                  x: 0.5,
                  y: 0.7,
                  fontSize: 20,
                  fontFace: "Arial",
                  color: THEME.primary,
                  bold: true,
                  align: "left"
                });

                // Add all remaining insights on additional slides
                currentInsights.forEach((insight, idx) => {
                  additionalSlide.addText(insight, {
                    x: 0.5,
                    y: 1.3 + (idx * 0.4),
                    w: 8.5,
                    h: 0.35,
                    fontSize: 12,
                    fontFace: "Arial",
                    color: THEME.text,
                    bullet: { type: "bullet" },
                    wrap: true,
                    breakLine: true
                  });
                });
              }
            }
          }
        });
      }

      // Generate proper filename based on options
      let fileName = "Analysis_Report";
      if (!includeTableData) {
        fileName += "_Charts_Only";
      } else if (tableRowOption === 'all') {
        fileName += "_All_Data";
      } else {
        fileName += "_Limited_Data";
      }
      fileName += ".pptx";

      // Save the file
      ppt.writeFile({ fileName: fileName });
    } catch (error) {
      console.error("An error occurred:", error);
    }
  };


  // React component for the download button with modal
  // const DownloadPPTButton = () => {
  //   const [showModal, setShowModal] = useState(false);

  //   const handleDownloadClick = () => {
  //     setShowModal(true);
  //   };
  // };

  // Alternative approach - if you're using a different selector or button
  // You can uncomment and modify this code as needed:
  /*
  const setupAlternativeButton = () => {
    const downloadButton = document.querySelector('.download-button');
    if (downloadButton) {
      downloadButton.addEventListener('click', showDownloadOptions);
    }
  };
  setupAlternativeButton();
  */

  // Save changes
  // const handleEditClicks = async (id: string, boardId: any) => {
  //   if (!id || !boardId) {
  //     console.error("Missing parameters:", { id, boardId });
  //     alert("Error: Missing required parameters. Please check.");
  //     return;
  //   }

  //   try {
  //     const updatedData = {
  //       board_id: boardId,
  //       configuration_details: JSON.stringify(editValues), // Ensure it's a string
  //       name: "Dataset used.csv", // Add the missing 'name' field
  //     };

  //     console.log("Payload being sent:", JSON.stringify(updatedData, null, 2));

  //     const response = await fetch(
  //       `https://llm-backend-lcrqhjywba-uc.a.run.app/main-boards/boards/ai-documentation/${id}`,
  //       {
  //         method: "PUT",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify(updatedData),
  //       }
  //     );

  //     if (!response.ok) {
  //       const errorData = await response.json();
  //       console.error("Error details:", errorData);
  //       alert(`Error: ${JSON.stringify(errorData)}`);
  //       return;
  //     }

  //     const result = await response.json();
  //     console.log("Update successful:", result);

  //     setData((prevData) =>
  //       prevData.map((item) =>
  //         item.id === id
  //           ? { ...item, configuration_details: { ...editValues } }
  //           : item
  //       )
  //     );
  //     setEditRowId(null);
  //   } catch (error) {
  //     console.error("Network or unexpected error:", error);
  //     alert(
  //       "A network or unexpected error occurred. Check the console for details."
  //     );
  //   }
  // };



  // Load comments from localStorage on component mount
  useEffect(() => {
    const savedComments = localStorage.getItem('promptComments');
    if (savedComments) {
      try {
        const parsed = JSON.parse(savedComments);

        // Process the dates in the parsed data
        const processedComments: { [key: string]: any[] } = {};

        Object.keys(parsed).forEach(promptId => {
          processedComments[promptId] = parsed[promptId].map((comment: any) => ({
            ...comment,
            createdAt: new Date(comment.createdAt),
            editedAt: comment.editedAt ? new Date(comment.editedAt) : null
          }));
        });

        setCommentsMap(processedComments);
      } catch (error) {
        console.error('Error loading comments:', error);
      }
    }
  }, []);

  // Save comments to localStorage when they change
  useEffect(() => {
    localStorage.setItem('promptComments', JSON.stringify(commentsMap));
  }, [commentsMap]);



  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       // Fetch the AI Documentation data from the API
  //       const response = await axios.get(
  //         `http://localhost:8002/main-boards/boards/ai-documentation/`,
  //         {
  //           headers: {
  //             "X-API-Key": "xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp",
  //           },
  //         }
  //       );

  //       // Log fetched data for debugging
  //       console.log("Fetched Data:", response.data);

  //       // Filter the data to only include entries with the specific boardId passed dynamically
  //       const filteredData = response.data.filter(
  //         (item: { board_id: string }) => String(item.board_id) === String(boardId)
  //       );

  //       // Log filtered data for debugging
  //       console.log("Filtered Data:", filteredData);

  //       // Set the filtered data
  //       setData(filteredData);
  //       setLoading(false);
  //     } catch (error) {
  //       console.error("Error fetching the AI documentation:", error);
  //       setLoading(false);
  //     }
  //   };

  //   // Only call fetchData if boardId exists
  //   if (boardId) {
  //     fetchData();
  //   } else {
  //     // If boardId does not exist, fetch all data or handle accordingly
  //     // Uncomment the following line if you want to fetch all data when no boardId
  //     // fetchData();
  //   }
  // }, [boardId]);
  const fetchData = useCallback(async () => {
    if (!boardId) return;

    setLoading(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/main-boards/boards/ai-documentation/`,
        {
          headers: {
            "X-API-Key":
              "xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp",
          },
        }
      );

      console.log("Fetched Data:", response.data);

      const filteredData = response.data.filter(
        (item: { board_id: string }) => String(item.board_id) === String(boardId)
      );

      console.log("Filtered Data:", filteredData);
      setData(filteredData);
    } catch (error) {
      console.error("Error fetching the AI documentation:", error);
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    // Only call fetchData if boardId exists
    if (boardId) {
      fetchData();
    } else {
      setLoading(false);
      // If boardId does not exist, fetch all data or handle accordingly
      // Uncomment the following line if you want to fetch all data when no boardId
      // fetchData();
    }
  }, [boardId, fetchData]);

  // Add this to load data immediately when component mounts
  useEffect(() => {
    // Force a re-trigger of the above useEffect if boardId exists
    if (boardId) {
      setLoading(true); // Trigger loading state
    }
  }, []); // Runs once on mount

  const handleSaveClicks = async (id: string, boardId: string | null) => {
    if (!id || !boardId) {
      console.error("Missing parameters:", { id, boardId });
      alert("Error: Missing required parameters. Please check.");
      return;
    }

    try {
      const updatedData = {
        board_id: boardId,
        configuration_details: JSON.stringify(editValues[id] || {}), // Ensure it's a string
        name: "Dataset used.csv", // Add the missing 'name' field
      };

      console.log("Payload being sent:", JSON.stringify(updatedData, null, 2));

      const response = await fetch(
        `${API_BASE_URL}/main-boards/boards/ai-documentation/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
           "X-API-Key": EXCEL_API_KEY
          },
          body: JSON.stringify(updatedData),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error details:", errorData);
        alert(`Error: ${JSON.stringify(errorData)}`);
        return;
      }

      const result = await response.json();
      console.log("Update successful:", result);

      setData((prevData) =>
        prevData.map((item) =>
          item.id === id
            ? { ...item, configuration_details: { ...editValues[id] } }
            : item
        )
      );
      setEditRowId(null);
      setEditRowKey(null);
      setEditValues((prev) => {
        const updatedEditValues = { ...prev };
        delete updatedEditValues[id]; // Remove only this row's edit values
        return updatedEditValues;
      });
    } catch (error) {
      console.error("Network or unexpected error:", error);
      alert(
        "A network or unexpected error occurred. Check the console for details."
      );
    }
  };


  const [data, setData] = useState<DocumentationItem[]>([]);


  // const handleInputChange = (e) => {
  //   setNewPromptName(e.target.value);

  //   // Auto-adjust height based on content
  //   const textarea = textareaRef.current;
  //   if (textarea) {
  //     textarea.style.height = "auto"; // Reset height
  //     textarea.style.height = textarea.scrollHeight + "px"; // Set height to scrollHeight
  //   }
  // };

  // const getPieData = (fallbackData = { labels: [], datasets: [{ data: [], backgroundColor: [] }] }) => {
  //   if (!runResult || !runResult.table) return fallbackData;

  //   const { columns, data } = runResult.table;
  //   const categoryIndex = columns.indexOf("Category");
  //   const billingIndex = columns.indexOf("Total Billing Amount");

  //   if (categoryIndex === -1 || billingIndex === -1) return fallbackData;

  //   const categoryTotals: { [key: string]: number } = {};

  //   data.forEach((row) => {
  //     const category = row[categoryIndex];
  //     const billing = parseFloat(row[billingIndex]) || 0;
  //     categoryTotals[category] = (categoryTotals[category] || 0) + billing;
  //   });

  //   return {
  //     labels: Object.keys(categoryTotals),
  //     datasets: [
  //       {
  //         data: Object.values(categoryTotals),
  //         backgroundColor: Object.keys(categoryTotals).map(() => getRandomColor()),
  //       },
  //     ],
  //   };
  // };


  // const getChartData = (type: "bar" | "line"): ChartData<"bar" | "line", number[], string> | null => {
  //   if (!runResult || !runResult.table) return null;

  //   const { columns, data } = runResult.table;
  //   const categoryIndex = columns.indexOf("Category");
  //   const billingIndex = columns.indexOf("Total Billing Amount");
  //   const patientIndex = columns.indexOf("Total Patient Count");

  //   if (categoryIndex === -1 || billingIndex === -1 || patientIndex === -1) return null;

  //   const labels = data.map((row) => row[categoryIndex]);
  //   const billingData = data.map((row) => parseFloat(row[billingIndex]) || 0);
  //   const patientData = data.map((row) => parseInt(row[patientIndex]) || 0);

  //   return {
  //     labels,
  //     datasets: [
  //       {
  //         type,
  //         label: "Total Billing Amount",
  //         data: billingData,
  //         backgroundColor: labels.map(() => getRandomColor()),
  //       },
  //       {
  //         type,
  //         label: "Total Patient Count",
  //         data: patientData,
  //         backgroundColor: labels.map(() => getRandomColor()),
  //       },
  //     ],
  //   } as ChartData<typeof type, number[], string>;
  // };



  // const getRandomColor = () => {
  //   const hue = Math.floor(Math.random() * 360);
  //   return hsl(hue, 70, 60);
  // };


  // Fetch table data for the specific board

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${API_BASE_URL}/main-boards/boards/data-management-table/get_all_tables_with_files`,
          {
            headers: {
             "X-API-Key": EXCEL_API_KEY,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const data = await response.json();

        // Filter the fetched data based on board_id
        const filteredData = data.filter(
          (row: { board_id: number }) => row.board_id === parseInt(boardId!)
        );
        setRows(filteredData); // Set the filtered data to the rows state
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unknown error occurred");
        }
      } finally {
        setLoading(false);
      }
    };

    if (view === "manage-tables" && boardId) {
      fetchData();
    }
  }, [view, boardId]);


  useEffect(() => {

    const fetchPrompts = async () => {
      if (!boardId) return;

      setIsLoading(true);
      setError(null);
      const startTime = performance.now(); // Start timer

      try {
        const response = await fetch(
          `${API_BASE_URL}/main-boards/boards/prompts/boards/${boardId}`,
          {
            headers: {
             "X-API-Key": EXCEL_API_KEY
            },
          }
        );

        const endTime = performance.now(); // End timer
        console.log(`API Response Time: ${(endTime - startTime).toFixed(2)} ms`);

        if (!response.ok) {
          throw new Error("Failed to fetch prompts");
        }

        const data: Prompt[] = await response.json();
        console.log("Fetched prompts data:", data);

        setPrompts(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "An unknown error occurred");
        console.error("Error fetching prompts:", error);
      } finally {
        setIsLoading(false);
      }
    };


    fetchPrompts();
  }, [boardId]);

  const handleRunnPrompt = async (promptText: string) => {
    setIsLoading(true);  // Start loading indicator
    // setIsRunClicked(true); // Set to true when the prompt is clicked

    // Validate that promptText is not empty
    if (!promptText.trim()) {
      console.error("Error: Prompt cannot be empty");
      alert("Please enter a valid prompt.");
      setIsLoading(false);  // Reset loading state
      return;
    }

    if (!boardId) {
      console.error("Error: Board ID is missing");
      alert("Board ID is required to run the prompt.");
      setIsLoading(false);  // Reset loading state
      return;
    }

    try {
      // Create the URL with query parameters
      const url = new URL(
        `${API_BASE_URL}/main-boards/boards/prompts/run_prompt_v2?`
      );
      url.searchParams.append("input_text", promptText);
      url.searchParams.append("board_id", boardId);  // Ensure boardId is set properly
      url.searchParams.append("user_name", "Shashi Raj");
      url.searchParams.append("use_cache", "true");

      console.log("Making request to:", url.href);

      // Send the POST request
      const response = await axios.post(url.href, {
        input_text: promptText,
        board_id: boardId,
        user_name: "Shashi Raj",
        use_cache: true,
      },
        {
          headers: {
           "X-API-Key": EXCEL_API_KEY,
          }
        }
      );

      // Check the response and handle accordingly
      if (response?.data) {
        console.log("Prompt run successfully:", response.data);
        setRunResult(response.data);  // Set the run result state
      } else {
        console.error("API response is empty or invalid.");
        alert("No valid response received.");
      }
    } catch (error) {
      // Handle different types of errors
      if (axios.isAxiosError(error)) {
        console.error("Axios Error:", error.response?.data || error.message);
        alert(`Error running the prompt: ${error.response?.data?.message || error.message}`);
      } else {
        console.error("Unexpected Error:", error);
        alert("An unexpected error occurred. Please try again later.");
      }
    } finally {
      setIsLoading(false);  // Reset loading state after completion
    }
  };


  // Handle prompt play
  const handlePlayClick = async (prompt: Prompt) => {
    setLoadingPromptPlay(prompt.id);  // Set loading state based on prompt id
    const promptText = prompt.prompt_text; // Extract prompt text

    console.log("Play button clicked, opening modal for prompt:", promptText);
    setSelectedPrompt(promptText); // Set selected prompt

    try {
      await handleRunnPrompt(promptText); // Run the prompt
      setIsResultModalOpen(true);  // Open the modal with results

      // Check for charts first to prioritize them
      if ((runResult?.charts ?? []).length > 0) {
        setActiveTab('charts');
      } else if (runResult?.table && runResult.table.columns?.length > 0) {
        setActiveTab('table');
      } else if ((runResult?.message ?? []).length > 0) {
        setActiveTab('message');
      } else {
        setActiveTab('message'); // Default to message if no specific result type found
      }
    } catch (error) {
      console.error("Error running prompt", error);
    } finally {
      setLoadingPromptPlay(null);  // Reset loading state
    }
  };

  // const handleOpenModal = () => {
  //   setIsModalOpen(true);
  //   setEditRow(null); // Reset editRow when opening modal for new entry
  //   setFormData({ tableName: "", tableDescription: "" }); // Reset form data
  // };


  // Function to open the modal
  const handleOpenUploadModal = (id: SetStateAction<string | null>) => {
    setSelectedTableId(id); // Set the selected table ID
    setIsUploadModalOpen(true); // Open the modal
  };


  const handleChange = (e: { target: { name: string; value: string; }; }) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };



  const handleRunPrompt = async () => {


    // if (!hasReprompted) {
    //   // Show popup if user hasn't clicked reprompt first
    //   setShowPopup(true);
    //   return;
    // }

    setIsLoading(true);
    setIsRunClicked(true); // Set to true when Run is clicked

    // Validate input
    if (!newPromptName?.trim()) {
      console.error("Error: Prompt cannot be empty");
      alert("Please enter a valid prompt.");
      setIsLoading(false);
      return;
    }

    if (!boardId) {
      console.error("Error: Board ID is missing");
      alert("Board ID is required to run the prompt.");
      setIsLoading(false);
      return;
    }

    try {
      const url = new URL(
        `${API_BASE_URL}/main-boards/boards/prompts/run_prompt_v2?`
      );

      // Append parameters
      url.searchParams.append("input_text", newPromptName.trim());
      url.searchParams.append("board_id", boardId);
      url.searchParams.append("user_name", "Shashi Raj");
      url.searchParams.append("use_cache", "true");

      console.log("Making request to:", url.href);

      // Make the POST request with Axios
      const response = await axios.post(
        url.href,
        {
          input_text: newPromptName.trim(),
          board_id: boardId,
          user_name: "Shashi Raj",
          use_cache: true,
        },
        {
          headers: {
            "X-API-Key": EXCEL_API_KEY
          },
        }
      );

      // Process the API response
      if (response?.data) {
        console.log("Prompt run successfully:", response.data);
        setRunResult(response.data); // Set the result to display it

        const hasCharts = response.data.charts?.length > 0;
        const hasTable = response.data.table?.columns?.length > 0;
        const hasMessage = response.data.message?.length > 0;

        // Determine the default active tab
        if (hasCharts && hasTable) {
          setActiveTab("charts"); // If both charts and table exist, default to charts
        } else if (hasTable) {
          setActiveTab("table");
        } else if (hasCharts) {
          setActiveTab("charts");
        } else if (hasMessage) {
          setActiveTab("message"); // If neither charts nor table exist, show message tab
        }

        console.log("Active Tab:", activeTab);

        // Check if the user asked for charts
        const chartKeywords = ["chart", "visualization"];
        const responseDetails = response.data.detail?.toLowerCase() || "";
        console.log("Response Details:", responseDetails); // Debugging

        // Determine if charts are needed based on prompt or response details
        const shouldShowCharts =
          chartKeywords.some((keyword) =>
            newPromptName.toLowerCase().includes(keyword)
          ) ||
          chartKeywords.some((keyword) => responseDetails.includes(keyword));

        console.log("Should Show Charts:", shouldShowCharts); // Debugging
        setShowCharts(shouldShowCharts); // Display the chart if applicable
      } else {
        console.warn("Warning: API returned no data.");
        alert("No data was returned from the server.");
      }
    } catch (error: unknown) {
      // Handle errors based on error type
      if (axios.isAxiosError(error)) {
        console.error("Axios Error:", error.response?.data || error.message);
        alert(
          `Server Error (${error.response?.status || "Unknown"}): ${error.response?.data?.message || error.message || "An error occurred"
          }`
        );
      } else if (error instanceof Error) {
        console.error("Error:", error.message);
        alert(`Error: ${error.message}`);
      } else {
        console.error("Unknown Error:", error);
        alert("An unknown error occurred. Please try again later.");
      }
    } finally {
      setIsLoading(false); // Reset loading state after API call (success or error)
    }
  };
  // const closePopup = () => {
  //   setShowPopup(false);
  // };


  const handleRePrompt = async () => {
    // setHasReprompted(true);
    setIsLoading(true); // Start loading
    try {
      // Make the API request to get a new prompt
      const response = await axios.post(
        `${API_BASE_URL}/main-boards/boards/prompts/re_prompt?`,
        null, // No request body
        {
          params: {
            input_text: newPromptName,
            board_id: boardId,
          },
          headers: {
            'X-API-Key': 'xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp',
          },
        }
      );

      console.log('API Response:', response.data);

      // Assuming the new prompt name is in response.data.newPromptName
      const fetchedPromptName = response.data.newPromptName || response.data;

      // Update the state with the fetched prompt
      setNewPromptName(fetchedPromptName);

      // Focus the textarea after fetching the prompt
      if (textareaRef.current) {
        textareaRef.current.focus(); // Focus works now with correct typing
      }
    } catch (error: unknown) {
      // Type guard for AxiosError or Error
      if (axios.isAxiosError(error)) {
        // Axios-specific error
        console.error('Axios Error:', error.response?.data || error.message);
        alert(
          `Server Error (${error.response?.status || 'Unknown'}): ${error.response?.data?.message || error.message || 'An error occurred'
          }`
        );
      } else if (error instanceof Error) {
        // Generic JavaScript Error
        console.error('Error:', error.message);
        alert(`Error: ${error.message}`);
      } else {
        // Unknown error type
        console.error('Unknown Error:', error);
        alert('An unknown error occurred. Please try again later.');
      }
    } finally {
      setIsLoading(false); // Stop loading regardless of success or failure
    }
  };



  // Handle prompt execution
  // const handleRunPrompt = async () => {
  //   if (!newPromptName) {
  //     console.error("Prompt cannot be empty");
  //     return;
  //   }

  //   try {
  //     const url = new URL(
  //       "https://llm-backend-lcrqhjywba-uc.a.run.app/main-boards/boards/prompts/run_prompt_v2"
  //     );

  //     url.searchParams.append("input_text", newPromptName);
  //     if (boardId) {
  //       url.searchParams.append("board_id", boardId.toString());
  //     } else {
  //       console.error("Board ID is null");
  //       return;
  //     }
  //     url.searchParams.append("user_name", "Shashi Raj");
  //     url.searchParams.append("use_cache", "true");

  //     console.log("Making request to:", url.href);

  //     const response = await axios.post(url.href, {
  //       input_text: newPromptName,
  //       board_id: boardId,
  //       user_name: "Shashi Raj",
  //       use_cache: true,
  //     });

  //     if (response?.data) {
  //       console.log("Prompt run successfully:", response.data);

  //       // setRunResult(response.data); // Set the result to display it
  //       // Check if the user asked for charts
  //       if (
  //         newPromptName.toLowerCase().includes("chart") ||
  //         response.data.detail.includes("chart")
  //       ) {
  //         setShowCharts(true);
  //       } else {
  //         setShowCharts(false);
  //       }
  //     } else {
  //       console.error("API response is not valid.");
  //     }
  //   } catch (error) {
  //     console.error("Error running prompt:", error);
  //   }
  // };




  // type TableRow = {
  //   id: string;
  //   table_name: string;
  //   table_description: string;
  // };

  const handleDeletes = async (row: TableRow) => {
    // Show confirmation modal instead of window.confirm
    setDeleteConfirmation({
      isOpen: true,
      rowToDelete: row,
    });
  };

  const confirmDelete = async () => {
    if (!deleteConfirmation.rowToDelete) return;

    try {
      const row = deleteConfirmation.rowToDelete;
      const response = await fetch(
        `${API_BASE_URL}/main-boards/boards/data-management-table/${row.id}`,
        {
          method: "DELETE",
          headers: {
           "X-API-Key": EXCEL_API_KEY
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        toast.error(`Failed to delete table: ${errorData.message || "Unknown error"}`);
        return;
      }

      // Remove the deleted row from the state
      setRows((prevRows) => prevRows.filter((item) => item.id !== row.id));
      toast.success(`Table "${row.table_name}" deleted successfully!`);
    } catch (error) {
      console.error("Error deleting table:", error);
      toast.error("An error occurred while deleting the table");
    } finally {
      // Close the confirmation modal
      setDeleteConfirmation({
        isOpen: false,
        rowToDelete: null,
      });
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmation({
      isOpen: false,
      rowToDelete: null,
    });
  };


  // Function to open the modal
  // const handleOpenUploadModal = (id: any) => {
  //   setSelectedTableId(id); // Set the selected table ID
  //   setIsUploadModalOpen(true); // Open the modal
  // };



  const handleEdit = (rowId: TableRow) => {
    setEditRow(rowId); // Set the row to edit
    setFormData({
      tableName: rowId.table_name,
      tableDescription: rowId.table_description,
    }); // Fill the form with row data
    setIsModallOpen(true); // Open the modal
  };


  // const handleAddPrompt = () => {
  //   // setIsAddingPrompt(true);
  //   setNewPromptName("");
  //   // setIsEditingPrompt(false);
  // };

  // Close modal function
  // The close button for the modal
  // const closeResultModal = () => {
  //   setIsResultModalOpen(false); // Close the modal when the close button is clicked
  // };


  // const handlePlayClick = (prompt: Prompt) => {
  //   setLoadingPromptPlay(prompt.id);
  //   setTimeout(() => setLoadingPromptPlay(null), 2000);
  // };

  const handleEditPrompt = (prompt: Prompt) => {
    setEditPromptId(prompt.id);
    setNewPromptName(prompt.prompt_text);
    setIsModalOpen(true);
  };


  const handleDeletePrompt = async (promptId: string) => {
    // Show confirmation toast with custom buttons
    const confirmToast = toast(
      ({ closeToast }) => (
        <div>
          <p style={{ marginBottom: '15px', color: '#333' }}>
            Are you sure you want to delete this prompt? This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              onClick={() => {
                closeToast();
                performDelete(promptId);
              }}
              style={{
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Delete
            </button>
            <button
              onClick={closeToast}
              style={{
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ),
      {
        position: "top-center",
        autoClose: false,
        hideProgressBar: true,
        closeOnClick: false,
        pauseOnHover: true,
        draggable: false,
        closeButton: false,
      }
    );
  };

  const performDelete = async (promptId: string) => {

    try {
      const response = await fetch(
        `${API_BASE_URL}/main-boards/boards/prompts/${promptId}`,
        {
          method: "DELETE",
          headers: {
           "X-API-Key": EXCEL_API_KEY
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Show success toast message
      toast.success("Prompt deleted successfully!", {
        position: "top-right",
        autoClose: 3000, // Close after 3 seconds
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "colored",
      });

      // Update the prompts list
      setPrompts(prompts.filter((prompt) => prompt.id !== promptId));
    } catch (error) {
      console.error("Failed to delete prompt:", error);
      // Show error toast message
      toast.error("Failed to delete prompt. Please try again.", {
        position: "top-right",
        autoClose: 3000, // Close after 3 seconds
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "colored",
      });
    }
  };


  // const handleSavePrompt = async () => {
  //   if (!newPromptName.trim()) {
  //     alert("Prompt cannot be empty!");
  //     return;
  //   }
  //   if (newPromptName.length > 255) {
  //     alert("Prompt must be between 1 and 255 characters.");
  //     return;
  //   }
  //   if (!boardId) {
  //     alert("Error: boardId is missing.");
  //     return;
  //   }

  //   const promptData = {
  //     board_id: boardId,
  //     prompt_text: newPromptName,
  //     prompt_out: "out_string",
  //     user_name: "Shashi Raj",
  //   };

  //   const url = editPromptId
  //     ? `https://llm-backend-lcrqhjywba-uc.a.run.app/main-boards/boards/prompts/${editPromptId}`
  //     : `https://llm-backend-lcrqhjywba-uc.a.run.app/main-boards/boards/prompts/`;

  //   const method = editPromptId ? "PUT" : "POST";

  //   try {
  //     const response = await fetch(url, {
  //       method,
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify(promptData),
  //     });

  //     if (!response.ok) {
  //       const errorData = await response.json();
  //       alert(`Failed to save prompt: ${errorData.message || "Unknown error"}`);
  //       return;
  //     }

  //     const newPromptData = await response.json();

  //     setPrompts((prevPrompts) =>
  //       editPromptId
  //         ? prevPrompts.map((prompt) =>
  //             prompt.id === editPromptId ? newPromptData : prompt
  //           )
  //         : [...prevPrompts, newPromptData]
  //     );

  //     setIsModalOpen(false);
  //     setNewPromptName("");
  //     setEditPromptId(null);
  //   } catch (error) {
  //     console.error("Network Error:", error);
  //     alert("Network error: Failed to save the prompt.");
  //   }
  // };

  const handleSavePrompt = async () => {
    setIsLoading(true); // Set loading to true when saving starts
    // Input validation
    if (!newPromptName.trim()) {
      alert("Prompt cannot be empty!");
      setIsLoading(false); // Reset loading state
      return;
    }
    // if (newPromptName.length > 255) {
    //   alert("Prompt must be between 1 and 255 characters.");
    //   return;
    // }
    if (!boardId) {
      alert("Error: boardId is missing.");
      setIsLoading(false); // Reset loading state
      return;
    }

    // Retrieve the logged-in user's data from sessionStorage (as set in login)
    let loggedInUserName = null;
    let loggedInUserId = null;

    try {
      const currentUserData = sessionStorage.getItem('currentUserData');
      if (currentUserData) {
        const userData = JSON.parse(currentUserData);
        loggedInUserName = userData.userName;
        loggedInUserId = userData.userId;
      }
    } catch (error) {
      console.error("Error parsing user data from sessionStorage:", error);
    }

    // Fallback to localStorage if sessionStorage doesn't have the data
    if (!loggedInUserName) {
      loggedInUserName = localStorage.getItem('loggedInUserName');
      loggedInUserId = localStorage.getItem('loggedInUserId');
    }

    // Final validation
    if (!loggedInUserName || loggedInUserName.trim() === "" || loggedInUserName === "Unknown User") {
      alert("Error: User name is missing in localStorage. Please log in again.");
      setIsLoading(false); // Reset loading state
      return;
    }

    console.log("Logged-in User:", loggedInUserName);
    console.log("User ID:", loggedInUserId);

    // Prepare request body
    const promptData = {
      board_id: boardId,
      prompt_text: newPromptName.trim(),
      prompt_out: "out_string", // Default value as per the API example
      user_name: loggedInUserName, // Use the logged-in user's name
      created_by: loggedInUserName
    };
    console.log("Prompt Data:", promptData);

    // Determine the URL and method based on edit mode
    const url = editPromptId
      ? `${API_BASE_URL}/main-boards/boards/prompts/${editPromptId}` // Update endpoint
      : `${API_BASE_URL}/main-boards/boards/prompts/`; // Create endpoint

    const method = editPromptId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
         "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify(promptData),
      });

      // Handle response
      if (!response.ok) {
        const errorData = await response.json();
        alert(`Failed to save prompt: ${errorData.message || "Unknown error"}`);
        setIsLoading(false); // Reset loading state
        return;
      }

      const newPromptData = await response.json();
      console.log("API Response Data:", newPromptData);

      // Update the prompts state
      setPrompts((prevPrompts) =>
        editPromptId
          ? prevPrompts.map((prompt) =>
            prompt.id === editPromptId
              ? { ...prompt, ...newPromptData }  // Spread both objects to preserve all fields
              : prompt
          )
          : [...prevPrompts, newPromptData]
      );

      // Close modal and reset state
      setIsModalOpen(false);
      setNewPromptName("");
      setEditPromptId(null);

      // Redirect to "Manage Prompts" tab
      setActiveTab("prompts"); // Redirect to the "prompts" tab
    } catch (error) {
      console.error("Network Error:", error);
      alert("Network error: Failed to save the prompt.");
    } finally {
      setIsLoading(false); // Reset loading state after the operation
    }
    // Redirect to Manage Prompts page

  };

  // const onDrop = (acceptedFiles: SetStateAction<File | null>[]) => {
  //   // Handle file drop
  //   setSelectedFile(acceptedFiles[0]); // You can handle multiple files as well
  //   };

  // const toggleDropdown = () => {
  //   setIsDropdownOpen(!isDropdownOpen);
  // };

  // const { getRootProps, getInputProps, isDragActive } = useDropzone({
  //   onDrop,
  //   accept: ".csv", // Specify accepted file types
  //   multiple: false, // Accept only a single file
  // });

  console.log("Board ID:", boardId);
  // console.log("Table ID:", tableId);


  // const handleToggleDropdown = (id: string) => {
  //   setExpandedRow(expandedRow === id ? null : id);
  // };

  // Function to close the modal
  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
  };


  // const handleEditClick = (id: string | null, item: Item) => {
  //   setDocId(id);
  //   setEditRowId(id);
  //   setEditValues(item.configuration_details);
  // };

  const handleChanges = (id: string, key: string, value: string) => {
    setEditValues((prevValues) => ({
      ...prevValues,
      [id]: {
        ...prevValues[id],
        [key]: value
      }
    }));
  };

  //  const handleSaveClick = async (id: string) => {
  //   try {
  //     const updatedData = {
  //       configuration_details: editValues,
  //     };

  //     console.log("editValues:", editValues);
  //     console.log("Payload being sent:", updatedData);

  //     const response = await fetch(
  //       "https://llm-backend-new-35486280762.us-central1.run.app/main-boards/boards/ai-documentation/${id}",
  //       {
  //         method: "PUT",
  //         headers: {
  //           "Content-Type": "application/json",
  //           "X-API-Key": "xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp",
  //         },
  //         body: JSON.stringify(updatedData),
  //       }
  //     );

  //     if (response.ok) {
  //       setData((prevData) =>
  //         prevData.map((item) =>
  //           item.id === id ? { ...item, configuration_details: editValues } : item
  //         )
  //       );
  //       setEditRowId(null);
  //     } else {
  //       const errorData = await response.json(); // Get server error details
  //       console.error("Error updating data:", response.statusText, errorData);
  //     }
  //   } catch (error) {
  //     console.error("Error updating data:", error);
  //   }
  // };

  const handleSubmitfile = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setIsUploading(true);

    if (!selectedDate || !selectedFile) {
      toast.error("Please select a month and a file to upload.");
      setIsUploading(false);
      return;
    }

    const formData = new FormData();
    formData.append("month_year", selectedDate);
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        `${API_BASE_URL}/main-boards/boards/data-management-table/status/upload/${selectedTableId}`,
        {
          method: "POST",
          headers: {
            "X-API-Key":
              "xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp",
          },
          body: formData,
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("Upload success:", data);
        toast.success("File uploaded successfully!");

        // ✅ Instant UI update before API refetch
        setRows(prevRows =>
          prevRows.map(row => {
            if (row.id === selectedTableId) {
              return {
                ...row,
                files: [
                  ...(row.files || []),
                  {
                    id: data.file_id,
                    month_year: selectedDate,
                    filename: selectedFile.name,
                    created_at: new Date().toISOString(),
                  },
                ],
              };
            }
            return row;
          })
        );

        // ✅ Refetch from backend to ensure data is in sync
        await fetchData();

        handleCloseUploadModal();
      } else {
        const errorData = await response.json();
        console.error("Upload failed:", errorData);
        toast.error(errorData.message || "Failed to upload the file.");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred during the upload.");
    } finally {
      setIsUploading(false);
    }
  };


  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
  };




  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    if (!formData.tableName || formData.tableName.length > 255) {
      console.error("Table Name must be between 1 and 255 characters");
      return;
    }

    const tableData = {
      board_id: boardId,
      table_name: formData.tableName,
      table_description: formData.tableDescription,
      table_column_type_detail: "",
    };

    try {
      const response = editRow
        ? await fetch(
          `${API_BASE_URL}/main-boards/boards/data-management-table/${editRow.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
             "X-API-Key": EXCEL_API_KEY
            },
            body: JSON.stringify(tableData),
          }
        )
        : await fetch(
          `${API_BASE_URL}/main-boards/boards/data-management-table/create`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
             "X-API-Key": EXCEL_API_KEY
            },
            body: JSON.stringify(tableData),
          }
        );

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error details:", errorData);
        throw new Error("Failed to save or update table: " + errorData.message);
      }

      const newTableData = await response.json();

      if (editRow) {
        setRows((prevRows: TableRow[]) =>
          prevRows.map((row: TableRow) =>
            row.id === editRow.id ? newTableData : row
          )
        );
      } else {
        setRows((prevRows) => [...prevRows, newTableData]);
      }

      setIsModallOpen(false); // Close the modal
      setFormData({ tableName: "", tableDescription: "" }); // Reset the form
      setEditRow(null); // Reset editRow
    } catch (error) {
      console.error("Error saving or updating table:", error);
    }
  };



  const handleCloseModal = () => {

    setNewPromptName("");
    setEditPromptId(null);
    setIsModalOpen(false); // Close the modal
    setActiveTab("prompts"); // Set the active tab to "prompts"
    setRunResult(null); // Clear the result data
    setShowCharts(false); // Reset chart visibility
    setIsRunClicked(false); // Reset to hide the tabs
    // Reset the flag that controls visibility of results

  };

  const truncateText = (text: string, maxLines: number) => {
    const words = text.split(" ");
    let truncated = "";
    let lineCount = 0;

    for (const word of words) {
      truncated += word + " ";
      if (truncated.split("\n").length > lineCount + 1) {
        lineCount++;
      }
      if (lineCount >= maxLines) {
        truncated += "...";
        break;
      }
    }
    return truncated.trim();
  };

  function handleDownloadClick(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): void {
    throw new Error("Function not implemented.");
  }

  function setShowModal(arg0: boolean): void {
    throw new Error("Function not implemented.");
  }



  //Master Settings APis

  // Fetch all items
  const fetchItems = async () => {
    setIsLoadingMaster(true);
    try {
      const response = await fetch(`${API_BASE_URL}/main-boards/boards/master-data-settings/`, {
        headers: {
          "Content-Type": "application/json",
         "X-API-Key": EXCEL_API_KEY
        },
      });
      const data: MasterDataItem[] = await response.json();
      setItemss(data);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setIsLoadingMaster(false);
    }
  };

  // Upload file
  const handleFileUpload = async () => {
    if (!selectedFileMaster || !tableNameMaster) return;

    const formData = new FormData();
    formData.append('file', selectedFileMaster);
    formData.append('table_name', tableNameMaster); // Add table name to form data
    formData.append('main_board_id', mainBoardId); // Include Main Board ID
    formData.append('board_id', boardId ?? ''); // Include Board ID, fallback to empty string if null

    try {
      const response = await fetch(`${API_BASE_URL}/main-boards/boards/master-data-settings/`, {
        method: 'POST',
        headers: {
         "X-API-Key": EXCEL_API_KEY
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Upload failed with details:', errorData);
        throw new Error(errorData.message || 'Upload failed');
      }

      await fetchItems();
      setUploadModalOpenMaster(false);
      setSelectedFileMaster(null);
      setTableNameMaster(''); // Reset table name after upload
      alert('File uploaded successfully!');

    } catch (error) {
      console.error('Error uploading file:', error);
      if (error instanceof Error) {
        alert(`Upload failed: ${error.message}`);
      } else {
        alert('Upload failed: An unknown error occurred');
      }
    }
  };
  // Fetch item details
  const fetchItemDetails = async (id: any) => {
    try {
      const response = await fetch(`${API_BASE_URL}/main-boards/${mainBoardId}/boards/${boardId}/master-data-settings/${id}`, {
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": EXCEL_API_KEY
        },
      });
      const data = await response.json();
      console.log('Item details:', data);
      return data; // Return the data for further processing
    } catch (error) {
      console.error('Error fetching item details:', error);
      throw error; // Re-throw the error if you want to handle it elsewhere
    }
  };

  // function downloadPPT(arg0: boolean, arg1: string) {
  //   throw new Error("Function not implemented.");
  // }

  // useEffect(() => {
  //   if (runResult) {
  //     if (runResult.table && runResult.table.columns && runResult.table.columns.length > 0) {
  //       setActiveTab("table");
  //     } else if ((runResult.message ?? []).length > 0) {
  //       setActiveTab("message");
  //     } else if (getPieData() || getChartData("bar") || getChartData("line")) {
  //       setActiveTab("charts");
  //     } else {
  //       setActiveTab("message"); // Default to message tab if nothing is found
  //     }
  //   }
  // }, [runResult]);

  return (


    <div className="flex-1 overflow-y-auto bg-gray-200 rounded-2xl shadow-lg border border-gray-200 min-h-screen">
      <header className="bg-white p-3 shadow-sm">
        <div className="flex justify-end items-center max-w-screen-xl mx-auto">
          {/* Left-aligned items (empty for now, can add logo or other items later) */}

          {/* Right-aligned dropdown showing current screen */}
          <div className="relative">
            <button
              onClick={toggleDropdown}
              className="flex items-center gap-2 text-gray-700 hover:bg-gray-50 px-3 py-1.5 rounded-md transition-colors border border-gray-200 text-sm"
            >
              <span className="text-sm font-medium">
                {location.pathname === '/Container' ? 'Consultant Role' :
                  location.pathname === '/CXO' ? 'CXO Role' :
                    'Select Screen'}
              </span>
              <svg
                className={`w-3 h-3 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {showDropdown && (
              <div
                ref={dropdownRef}
                className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50"
              >
                <a
                  href="/Dashboard"
                  className={`block px-4 py-2 text-sm ${location.pathname === '/Container' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  Consultant Role
                </a>
                <a
                  href="/CXO"
                  className={`block px-4 py-2 text-sm ${pathname === '/CXO' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  CXO Role
                </a>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* <header className="bg-white border-b p-4 flex justify-between items-center shadow-md">
        <h1 className="text-xl font-semibold">Sales Analysis Board</h1>
        <div className="flex items-center gap-4 ml-auto">
          <div className="flex items-center gap-2">
            <User className="text-black w-5 h-5" /> 
            <span className="text-black">{loggedInUserEmail}</span> 
          </div>
          <Settings className="text-gray-900 w-5 h-5" /> 
        </div>
      </header> */}

      <div className="sticky top-0 bg-gray-200 z-10 border-b border-gray-200">
        <div className="w-full">
          <div className="max-w-[1400px] mx-auto px-4 py-4">
            {/* Tab Navigation */}
            <div className="bg-white rounded-2xl shadow-lg p-2 mb-4 border border-gray-200">
              <div className="flex gap-2 p-1 bg-gray-200 rounded-xl overflow-x-auto">
                {[
                  { key: "prompts", label: "Manage Prompts" },
                  { key: "repository", label: "Prompts Repository" },
                  { key: "tables", label: "Manage Tables" },
                  { key: "tally", label: "Manage ETL" },
                  { key: "documentation", label: "AI Documentation" },
                  { key: "master", label: "Master Settings" },
                  { key: "parameters", label: "Parameter Settings" },
                  { key: "timeline", label: "Timeline Settings" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    className={`flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm whitespace-nowrap ${activeTab === tab.key
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                      }`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    <b>{tab.label}</b>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>



        {/* Tab Content */}
        {activeTab === "prompts" && (
          <div className="w-full">
            {/* Header with search and button */}
            <div className="w-full bg-white border-b">
              <div className="max-w-[1400px] mx-auto px-4 py-4">
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Search prompts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full py-2 px-4 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                    {searchTerm ? (
                      <button
                        onClick={() => setSearchTerm("")}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </button>
                    ) : (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>

                  <button
                    className="py-2 px-4 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm font-medium whitespace-nowrap"
                    onClick={() => setIsModalOpen(true)}
                  >
                    New Prompts +
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable content section */}
            <div className="w-full">
              <div className="max-w-[1400px] mx-auto px-4 py-6">
                {!isLoading && filteredPrompts.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 auto-rows-fr">
                    {filteredPrompts.map((prompt, index) => (
                      <div
                        key={prompt.id}
                        className="prompt-card border rounded-lg shadow-md p-4 bg-white transition-all duration-300 hover:shadow-xl flex flex-col justify-between"
                        style={{
                          minHeight: '200px',
                          maxWidth: '100%'
                        }}
                      >
                        <p
                          className="text-sm font-semibold mb-3 flex-grow"
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            wordBreak: 'break-word',
                            lineHeight: '1.4'
                          }}
                          title={prompt.prompt_text}
                        >
                          {index + 1}. &quot;{prompt.prompt_text}&quot;
                        </p>

                        <div className="mt-auto">
                          <div className="mb-2 text-xs">
                            <p className="text-gray-600 truncate">
                              Created By: {prompt.user_name && prompt.user_name !== "undefined" ? prompt.user_name : "Shashi Raj"}
                            </p>
                            <p className="text-gray-600">
                              Updated: {new Date(prompt.updated_at || prompt.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <hr className="my-2 border-t" />
                          <div className="flex justify-center items-center gap-3 mt-2">
                            <button
                              className="text-gray-700 hover:text-blue-600 transition-colors p-1"
                              onClick={() => handlePlayClick(prompt)}
                              title="Play"
                            >
                              <FaPlay size={14} />
                            </button>
                            <button
                              className="text-gray-700 hover:text-blue-600 transition-colors p-1"
                              onClick={() => handleEditPrompt(prompt)}
                              title="Edit"
                            >
                              <FaPen size={14} />
                            </button>
                            <button
                              className="text-gray-700 hover:text-red-600 transition-colors p-1"
                              onClick={() => handleDeletePrompt(prompt.id)}
                              title="Delete"
                            >
                              <FaTrash size={14} />
                            </button>
                            <button
                              className="text-gray-700 hover:text-blue-600 transition-colors p-1 relative"
                              onClick={() => handleCommentClick(prompt.id)}
                              title="Comments"
                            >
                              <FaComment size={14} />
                              {getCommentCount(prompt.id) > 0 && (
                                <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-[10px] rounded-full h-3.5 w-3.5 flex items-center justify-center leading-none">
                                  {getCommentCount(prompt.id)}
                                </span>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {!isLoading && filteredPrompts.length === 0 && (
                  <div className="text-center py-10">
                    <p className="text-gray-500 text-base">
                      {searchTerm ? `No prompts found for "${searchTerm}"` : "No prompts available"}
                    </p>
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm("")}
                        className="mt-4 text-blue-500 hover:text-blue-700 text-sm"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "repository" && (
          <div className="w-full">
            {/* Search bar section */}
            <div className="w-full bg-white border-b">
              <div className="max-w-[1400px] mx-auto px-4 py-4">
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Search prompts..."
                      value={searchTermRepository}
                      onChange={(e) => setSearchTermRepository(e.target.value)}
                      className="w-full py-2 px-4 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {searchTermRepository ? (
                      <button
                        onClick={() => setSearchTermRepository("")}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </button>
                    ) : (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Grid section */}
            <div className="w-full">
              <div className="max-w-[1400px] mx-auto px-4 py-6">
                {!isLoading && filteredRepositoryPrompts.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 auto-rows-fr">
                    {filteredRepositoryPrompts.map((prompt, index) => (
                      <div
                        key={prompt.id}
                        className="prompt-card border rounded-lg shadow-md p-4 bg-white transition-all duration-300 hover:shadow-xl flex flex-col justify-between cursor-pointer"
                        style={{ minHeight: '200px', maxWidth: '100%' }}
                        onClick={() => handlePlayClick(prompt)}
                      >
                        {/* Limit text to 3 lines with ellipsis */}
                        <p
                          className="text-sm font-semibold mb-4 flex-grow"
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            wordBreak: 'break-word',
                            overflowWrap: 'break-word'
                          }}
                          title={prompt.prompt_text}
                        >
                          {index + 1}. &quot;{prompt.prompt_text}&quot;
                        </p>

                        {/* Divider */}
                        <hr className="my-2 border-t" />

                        <div className="mt-2 text-xs space-y-1">
                          <p className="opacity-90 truncate">
                            Created By: {prompt.user_name && prompt.user_name !== "undefined" ? prompt.user_name : "Shashi Raj"}
                          </p>
                          <p className="opacity-80">
                            Updated: {new Date(prompt.updated_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !isLoading ? (
                  <div className="text-center py-10">
                    <p className="text-gray-500 text-lg">
                      {searchTermRepository ? `No repository prompts found for "${searchTermRepository}"` : "No repository prompts available"}
                    </p>
                    {searchTermRepository && (
                      <button
                        onClick={() => setSearchTermRepository("")}
                        className="mt-4 text-blue-500 hover:text-blue-700"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}

        {/* Inline Comment Modal */}
        {isCommentOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            {/* Semi-transparent overlay */}
            <div
              className="absolute inset-0 bg-black bg-opacity-50"
              onClick={handleCloseComment}
            ></div>
            <div className="bg-white w-96 max-w-md rounded-lg shadow-lg z-10 relative">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-sm font-medium">
                  {editingCommentId !== null ? 'Edit Comment' : 'Comments'}
                </h3>
                <button onClick={handleCloseComment} className="text-gray-500 hover:text-gray-700">
                  <FaTimes size={14} />
                </button>
              </div>

              {/* Existing Comments Section */}
              {getCurrentPromptComments().length > 0 && !editingCommentId && (
                <div className="px-4 py-2 max-h-60 overflow-y-auto">
                  {getCurrentPromptComments().map((comment) => (
                    <div key={String(comment.id)} className="border-b pb-2 mb-2 last:border-0">
                      <div className="flex justify-between items-start">
                        <p className="text-sm text-gray-800">{comment.text}</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditComment(Number(comment.id))}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <FaEdit size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteComment(Number(comment.id))}
                            className="text-red-600 hover:text-red-800"
                          >
                            <FaTrash size={12} />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {comment.editedAt
                          ? `Edited: ${formatDate(comment.editedAt)}`
                          : `Added: ${formatDate(comment.createdAt)}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSaveComment} className="p-3">
                <textarea
                  className="w-full p-2 border rounded-md mb-3 h-24 text-sm"
                  placeholder="Enter your comment here..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCloseComment}
                    className="px-3 py-1 text-xs border rounded-md text-gray-700 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    {editingCommentId !== null ? 'Update' : 'Save'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* {comments.length > 0 && (
          <div className="mt-4 border-t pt-3">
            <h4 className="text-sm font-medium mb-2">Comments:</h4>
            <ul className="space-y-2">
              {comments.map(comment => (
                <li key={comment.id} className="text-sm bg-gray-50 p-2 rounded">
                  <p>{comment.text}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(comment.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )} */}

        {isResultModalOpen && runResult && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full h-full max-w-full relative overflow-y-auto">
              <div className="result-modal">
                <div className="result-modal-content">
                  <span
                    className="close-btn absolute top-2 right-2 cursor-pointer text-2xl text-gray-600"
                    onClick={() => {
                      setIsResultModalOpen(false); // Close the modal
                      setActiveTab("prompts"); // Switch back to the "prompts" tab
                    }}


                  >
                    &times;
                  </span>

                  <h3 className="text-xl font-semibold mb-4">Prompt</h3>
                  <textarea
                    value={selectedPrompt || ""} // Display the selected prompt text
                    readOnly
                    rows={7}
                    className="w-full p-2 border border-gray-300 rounded"
                  />

                  <h3 className="text-xl font-semibold mt-6">Run Result</h3>
                  <div className="run-results mt-6">
                    {/* Tab buttons for navigation */}
                    <div className="tabs flex justify-end space-x-2 mb-4">
                      {['message', 'table', 'charts'].map((tab) => (
                        <button
                          key={tab}
                          onClick={() => {
                            setActiveTab(tab);
                            setIsResultModalOpen(true); // Open modal only for the active tab
                          }}

                          className={`tab-button px-4 py-2 rounded ${activeTab === tab ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                        >
                          {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                      ))}
                    </div>

                    {/* Tab Content */}
                    <div className="tab-content">
                      {activeTab === 'message' && runResult.message && (
                        <div className="message-tab">
                          <p>{runResult.message[0]}</p>
                        </div>
                      )}

                      {activeTab === 'table' && runResult.table?.columns?.length > 0 && (
                        <div className="table-tab">
                          {runResult?.table && runResult.table.columns?.length > 0 ? (
                            <div className="mt-4">

                              {/* Download Excel Button */}
                              <div className="flex justify-end">
                                <button
                                  onClick={downloadExcel}
                                  className="mb-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                                >
                                  Download as Excel
                                </button>
                              </div>
                              {/* <h4 className="font-medium text-lg">Table Data:</h4> */}
                              <div className="max-h-94 overflow-y-auto border border-gray-300 rounded">
                                <table className="min-w-full table-auto">
                                  <thead>
                                    <tr>
                                      {runResult.table.columns.map((col, idx) => (
                                        <th key={`col-header-${idx}-${col}`} className="p-2 border-b text-left">
                                          {col}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {runResult.table.data.length > 0 ? (
                                      runResult.table.data.map((row, rowIdx) => (
                                        <tr key={rowIdx}>
                                          {row.map((cell, cellIdx) => (
                                            <td key={cellIdx} className="p-2 border-b">
                                              {cell}
                                            </td>
                                          ))}
                                        </tr>
                                      ))
                                    ) : (
                                      <tr>
                                        <td
                                          colSpan={runResult.table.columns.length}
                                          className="text-center p-2"
                                        >
                                          No data available.
                                        </td>
                                      </tr>
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ) : (
                            <p>No table data found.</p>
                          )}
                        </div>
                      )}

                      {activeTab === 'charts' && runResult.charts && (
                        <div className="charts-tab">
                          <div className="flex justify-end">
                            <button
                              onClick={() => setShowDownloadModal(true)}
                              className="mb-4 px-4 py-2 bg-blue-500 text-white rounded-md"
                            >
                              Download as PPT
                            </button>
                            {showDownloadModal && (
                              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
                                  <h3 className="text-xl font-bold text-blue-700 mb-4">Download Report Options</h3>
                                  <p className="font-bold mb-2">Charts Only:</p>
                                  <p className="mb-4">Please select the type of report you would like to download:</p>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => {
                                        setShowDownloadModal(false);
                                        downloadPPT(false, 'limited');
                                      }}
                                      className="flex-1 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition-colors"
                                    >
                                      Download
                                    </button>
                                    <button
                                      onClick={() => {
                                        const selectedOptionElement = document.querySelector('input[name="tableRows"]:checked');
                                        const selectedOption = selectedOptionElement ? (selectedOptionElement as HTMLInputElement).value : 'limited';
                                        setEmailData(prev => ({
                                          ...prev,
                                          reportType: 'complete',
                                          tableOption: selectedOption
                                        }));
                                        setShowEmailModal(true);
                                      }}
                                      className="flex-1 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition-colors"
                                    >
                                      Send via Email
                                    </button>
                                  </div>

                                  <div className="border-t border-gray-200 pt-4 mb-4">
                                    <p className="font-bold mb-2">Include table data in report:</p>

                                    <div className="space-y-2 mb-4">
                                      <div className="flex items-center">
                                        <input
                                          type="radio"
                                          id="limitedRows"
                                          name="tableRows"
                                          value="limited"
                                          defaultChecked
                                          className="mr-2"
                                        />
                                        <label htmlFor="limitedRows">First 20 rows only</label>
                                      </div>

                                      <div className="flex items-center">
                                        <input
                                          type="radio"
                                          id="allRows"
                                          name="tableRows"
                                          value="all"
                                          className="mr-2"
                                        />
                                        <label htmlFor="allRows">All table rows</label>
                                      </div>
                                    </div>
                                    <div className="flex gap-2">
                                      <button
                                        onClick={() => {
                                          const selectedOptionElement = document.querySelector('input[name="tableRows"]:checked');
                                          const selectedOption = selectedOptionElement ? (selectedOptionElement as HTMLInputElement).value : 'limited';
                                          setShowDownloadModal(false);
                                          downloadPPT(true, selectedOption);
                                        }}
                                        className="flex-1 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 transition-colors"
                                      >
                                        Download
                                      </button>
                                      <button
                                        onClick={() => {
                                          const selectedOptionElement = document.querySelector('input[name="tableRows"]:checked');
                                          const selectedOption = selectedOptionElement ? (selectedOptionElement as HTMLInputElement).value : 'limited';
                                          setEmailData(prev => ({
                                            ...prev,
                                            reportType: 'complete',
                                            tableOption: selectedOption
                                          }));
                                          setShowEmailModal(true);
                                        }}
                                        className="flex-1 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition-colors"
                                      >
                                        Send via Email
                                      </button>
                                    </div>
                                  </div>

                                  <button
                                    onClick={() => setShowDownloadModal(false)}
                                    className="w-full py-2 bg-gray-200 text-gray-800 rounded border border-gray-300"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Email Modal */}
                            {showEmailModal && (
                              <div
                                className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center"
                                style={{ zIndex: 9999 }}
                              >
                                <div className="bg-white p-6 rounded-lg shadow-xl max-w-lg w-full mx-4">
                                  <h3 className="text-xl font-bold text-green-700 mb-4">Send Report via Email</h3>

                                  <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-400 rounded">
                                    <p className="text-sm text-blue-800">
                                      <strong>Report Type:</strong> {emailData.reportType === 'charts-only' ? 'Charts Only' : 'Complete Report'}
                                      {emailData.reportType === 'complete' && (
                                        <><br /><strong>Table Data:</strong> {emailData.tableOption === 'all' ? 'All rows' : 'First 20 rows only'}</>
                                      )}
                                    </p>
                                  </div>

                                  <form className="space-y-4">
                                    <div>
                                      <label htmlFor="recipientEmail" className="block text-sm font-medium text-gray-700 mb-1">
                                        Recipient Email Address *
                                      </label>
                                      <input
                                        type="email"
                                        id="recipientEmail"
                                        value={emailData.email}
                                        onChange={(e) => setEmailData(prev => ({ ...prev, email: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        placeholder="recipient@example.com"
                                        required
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor="emailSubject" className="block text-sm font-medium text-gray-700 mb-1">
                                        Subject
                                      </label>
                                      <input
                                        type="text"
                                        id="emailSubject"
                                        value={emailData.subject}
                                        onChange={(e) => setEmailData(prev => ({ ...prev, subject: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        placeholder="Data Analysis Report"
                                      />
                                    </div>

                                    <div>
                                      <label htmlFor="emailMessage" className="block text-sm font-medium text-gray-700 mb-1">
                                        Additional Message (Optional)
                                      </label>
                                      <textarea
                                        id="emailMessage"
                                        value={emailData.message}
                                        onChange={(e) => setEmailData(prev => ({ ...prev, message: e.target.value }))}
                                        rows={4}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        placeholder="Enter any additional message..."
                                      />
                                    </div>

                                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded">
                                      <div className="flex">
                                        <div className="flex-shrink-0">
                                          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                          </svg>
                                        </div>
                                        <div className="ml-3">
                                          <p className="text-sm text-yellow-700">
                                            This will open your default email client. The report file will need to be manually attached.
                                          </p>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex gap-3 pt-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (!emailData.email) {
                                            alert('Please enter a recipient email address');
                                            return;
                                          }
                                          const includeTable = emailData.reportType === 'complete';
                                          const tableOption = emailData.tableOption || 'limited';
                                          sendViaEmail(includeTable, tableOption);
                                        }}
                                        className="flex-1 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 transition-colors"
                                      >
                                        Send Email
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setShowEmailModal(false);
                                          setEmailData({ email: '', subject: '', message: '', tableOption: 'limited', reportType: '' });
                                        }}
                                        className="flex-1 py-2 bg-gray-200 text-gray-800 rounded border border-gray-300 hover:bg-gray-300 transition-colors"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </form>
                                </div>
                              </div>
                            )}
                          </div>
                          {/* <p className="text-center">Charts will be displayed here.</p> */}

                          {/* Flex container for charts */}
                          <div className="my-4 flex flex-wrap justify-center gap-6">
                            {runResult.charts && runResult.charts.map((chart: ChartData, index: number) => {
                              switch (chart.chart_type) {
                                case 'pie':
                                  return (
                                    <div key={`pie-chart-${index}`} className="w-full max-w-[400px] flex-1 chart-container">
                                      <h5 className="text-lg font-semibold text-center">Pie Chart</h5>
                                      <div style={{ height: "400px" }}>
                                        <Pie data={getPieData(chart)}
                                          options={{
                                            maintainAspectRatio: false,
                                            plugins: { legend: { display: true, position: "top" } }
                                          }}
                                        />
                                      </div>
                                      <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                                        <h6 className="text-md font-semibold mb-2">Insights:</h6>
                                        <ul className="list-disc list-inside">
                                          {chart.insight && chart.insight.map((insight, insightIndex) => (
                                            <li key={`pie-insight-${index}-${insightIndex}`} className="text-sm">
                                              {insight}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    </div>
                                  );
                                case 'bar':
                                  return (
                                    <div key={`bar-chart-${index}`} className="w-full max-w-[500px] flex-1 chart-container">
                                      <h5 className="text-lg font-semibold text-center">Bar Chart</h5>
                                      <div style={{ height: "400px" }}>
                                        <Bar
                                          data={getChartData(chart, 'bar')}
                                          options={{
                                            maintainAspectRatio: false,
                                            plugins: { legend: { display: true, position: "top" } },
                                            scales: { y: { beginAtZero: true } },
                                          }}
                                        />
                                      </div>
                                      <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                                        <h6 className="text-md font-semibold mb-2">Insights:</h6>
                                        <ul className="list-disc list-inside">
                                          {chart.insight && chart.insight.map((insight, insightIndex) => (
                                            <li key={`bar-insight-${index}-${insightIndex}`} className="text-sm">
                                              {insight}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    </div>
                                  );
                                case 'line':
                                  return (
                                    <div key={`line-chart-${index}`} className="w-full max-w-[500px] flex-1 chart-container">
                                      <h5 className="text-lg font-semibold text-center">Line Chart</h5>
                                      <div style={{ height: "400px" }}>
                                        <Line
                                          data={getChartData(chart, 'line')}
                                          options={{
                                            maintainAspectRatio: false,
                                            plugins: { legend: { display: true, position: "top" } },
                                            scales: { y: { beginAtZero: true } },
                                          }}
                                        />
                                      </div>
                                      <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                                        <h6 className="text-md font-semibold mb-2">Insights:</h6>
                                        <ul className="list-disc list-inside">
                                          {chart.insight && chart.insight.map((insight, insightIndex) => (
                                            <li key={`line-insight-${index}-${insightIndex}`} className="text-sm">
                                              {insight}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    </div>
                                  );
                                default:
                                  return null;
                              }
                            })}
                          </div>
                        </div>
                      )}



                      {/* Modal */}

                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        )}

        {isLoading && <Spinner />}

        {activeTab === "tables" && (
          <div className="p-4">
            {/* <div className="sticky top-0 bg-gray-100 z-10 p-4 border-b border-gray-300"> */}
            <div className="flex justify-end">
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                onClick={handleeOpenModal}
              >
                + New Info-Object
              </button>
            </div>
            {/* </div> */}

            <div className="p-4">
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Info-Object Name</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Info-Object Description</th>
                      <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {rows.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-6 py-4 text-center text-black-500">
                          No tables available for this board.
                        </td>
                      </tr>
                    ) : (
                      rows.map((row) => (
                        <React.Fragment key={row.id} >
                          <tr className="hover:bg-gray-50" >
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-black-500">{row.table_name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-black-500">{row.table_description}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                              <div className="flex justify-center space-x-4">
                                <button
                                  onClick={() => handleEdit(row)}
                                  className="text-blue-600 hover:text-blue-800 p-1"
                                  title="Edit"
                                >
                                  <FaPen size={18} />
                                </button>
                                <button
                                  onClick={() => handleDeletes(row)}
                                  className="text-red-600 hover:text-red-800 p-1"
                                  title="Delete"
                                >
                                  <FaTrash size={18} />
                                </button>
                                <button
                                  onClick={() => handleOpenUploadModal(row.id)}
                                  className="text-green-600 hover:text-green-800 p-1"
                                  title="Upload"
                                >
                                  <FaFileUpload size={18} />
                                </button>
                                <button
                                  onClick={() => toggleDropdowns(row.id)}
                                  className="text-black-600 hover:text-black-800 p-1"
                                  title={isDropdownOpenn === row.id ? "Collapse" : "Expand"}
                                >
                                  {isDropdownOpenn === row.id ? <FaCaretUp size={18} /> : <FaCaretDown size={18} />}
                                </button>
                              </div>
                            </td>
                          </tr>
                          {isDropdownOpenn === row.id && (
                            <tr>
                              <td colSpan={3} className="px-0 py-0">
                                <div className="px-6 py-4 bg-gray-50">
                                  <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                      <thead className="bg-gray-100">
                                        <tr>
                                          <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Month Year</th>
                                          <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">File Name</th>
                                          <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Created On</th>
                                        </tr>
                                      </thead>
                                      <tbody className="bg-white divide-y divide-gray-200">
                                        {row.files && row.files.length > 0 ? (
                                          row.files.map((file) => (
                                            <tr key={file.id} className="hover:bg-gray-50">
                                              <td className="px-4 py-2 whitespace-nowrap text-sm text-black-500">{file.month_year}</td>
                                              <td className="px-4 py-2 whitespace-nowrap text-sm text-black-500">{file.filename}</td>
                                              <td className="px-4 py-2 whitespace-nowrap text-sm text-black-500">
                                                {new Date(file.created_at).toLocaleDateString()}
                                              </td>
                                            </tr>
                                          ))
                                        ) : (
                                          <tr>
                                            <td colSpan={3} className="px-4 py-2 text-center text-sm text-gray-500">
                                              No files available
                                            </td>
                                          </tr>
                                        )}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}

                          {/* Delete Confirmation Modal */}
                          {deleteConfirmation.isOpen && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                              <div className="bg-white rounded-lg p-6 max-w-md w-full">
                                <div className="flex justify-between items-center mb-4">
                                  <h3 className="text-lg font-semibold">Confirm Deletion</h3>
                                  <button onClick={cancelDelete} className="text-gray-500 hover:text-gray-700">
                                    <FaTimes />
                                  </button>
                                </div>
                                <p className="mb-6">
                                  Are you sure you want to delete the table "
                                  <span className="font-semibold">{deleteConfirmation.rowToDelete?.table_name}</span>"?
                                  This action cannot be undone.
                                </p>
                                <div className="flex justify-end space-x-3">
                                  <button
                                    onClick={cancelDelete}
                                    className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={confirmDelete}
                                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </React.Fragment>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modals remain the same */}
            {isUploadModalOpen && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
                <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                  <div className="flex justify-end">
                    <button onClick={handleCloseUploadModal} className="text-gray-400 hover:text-gray-500">
                      <FaTimes />
                    </button>
                  </div>
                  <form onSubmit={handleSubmitfile} className="mt-4">
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="datePicker">
                        Select Date:
                      </label>
                      <input
                        type="date" // Changed to "date" instead of "month"
                        id="datePicker"
                        name="date"
                        value={selectedDate}
                        onChange={handleDateChange}
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        required
                      />
                    </div>
                    <div className="mb-6">
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer">
                        <input
                          id="fileInput"
                          name="file"
                          type="file"
                          onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                              setSelectedFile(e.target.files[0]);
                            }
                          }}
                          className="hidden"
                        />
                        <label htmlFor="fileInput" className="cursor-pointer">
                          <FaUpload className="text-gray-500 mx-auto mb-2" size={24} title="Upload a file" />
                          <p className="text-sm text-gray-600 mb-2">
                            {selectedFile ? `Selected File: ${selectedFile.name}` : 'Click or drag file to upload'}
                          </p>
                        </label>
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isUploading}
                        className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline ${isUploading ? 'opacity-75 cursor-not-allowed' : ''
                          }`}
                      >
                        {isUploading ? (
                          <span className="flex items-center">
                            <svg
                              className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Uploading...
                          </span>
                        ) : (
                          'Upload'
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {isModallOpen && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
                <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                  <form onSubmit={handleSubmit} className="mt-4">
                    <div className="mb-4">
                      <label className="block text-black-700 text-sm font-bold mb-2">
                        Info-Object Name
                      </label>
                      <input
                        type="text"
                        name="tableName"
                        value={formData.tableName}
                        onChange={handleChange}
                        required
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                    </div>
                    <div className="mb-6">
                      <label className="block text-black-700 text-sm font-bold mb-2">
                        Info-Object Description
                      </label>
                      <input
                        type="text"
                        name="tableDescription"
                        value={formData.tableDescription}
                        onChange={handleChange}
                        required
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="submit"
                        className="w-full max-w-xs bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={handleeCloseModal}
                        className="w-full max-w-xs bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                      >
                        Close
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}


        {activeTab === "documentation" && (
          <div className="w-full">
            <div className="max-w-[1400px] mx-auto px-4 py-6">
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
                        <th className="w-12 px-4 py-3 text-center">
                          {/* <input type="checkbox" /> */}
                        </th>
                        <th className="px-4 py-3 text-left">Name</th>
                        <th className="w-20 px-4 py-3 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {data.length > 0 ? (
                        data.map((item) => {
                          const isDropdownOpen = expandedRow === item.id;
                          const isEditMode = editRowId === item.id;

                          return (
                            <React.Fragment key={item.id}>
                              {/* Main Row */}
                              <tr className="hover:bg-gray-100">
                                {/* Checkbox */}
                                <td className="px-4 py-3 text-center">
                                  {/* <input type="checkbox" /> */}
                                </td>

                                {/* Display item.name */}
                                <td className="px-4 py-3">
                                  <input
                                    type="text"
                                    value={item.name}
                                    className="border border-gray-300 rounded-md p-2 w-full"
                                    readOnly
                                  />
                                </td>

                                {/* Actions with dropdown toggle */}
                                <td className="px-4 py-3">
                                  <button
                                    onClick={() => handleToggleDropdown(item.id)}
                                    className="text-black bg-gray-200 p-2 rounded-lg hover:bg-gray-300"
                                  >
                                    {isDropdownOpen ? (
                                      <MdArrowDropUp size={20} />
                                    ) : (
                                      <MdArrowDropDown size={20} />
                                    )}
                                  </button>
                                </td>
                              </tr>

                              {/* Dropdown Row - FIXED */}
                              {isDropdownOpen && (
                                <tr className="bg-gray-50">
                                  <td colSpan={3} className="px-0 py-0">
                                    <div className="px-6 py-4">
                                      <div className="overflow-x-auto">
                                        <table className="min-w-full bg-white border border-gray-200">
                                          <thead>
                                            <tr className="bg-gray-200">
                                              <th className="px-4 py-3 text-left whitespace-nowrap">Key</th>
                                              <th className="px-4 py-3 text-left whitespace-nowrap">Description</th>
                                              <th className="px-4 py-3 text-left w-20">Actions</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-gray-200">
                                            {Object.entries(item.configuration_details).map(
                                              ([key, description], index) => (
                                                <tr key={index}>
                                                  {/* Key - Responsive width */}
                                                  <td className="px-4 py-3">
                                                    <input
                                                      type="text"
                                                      value={key}
                                                      className="border border-gray-300 rounded-md p-2 bg-gray-200 w-full min-w-[200px] max-w-[350px]"
                                                      readOnly
                                                    />
                                                  </td>

                                                  {/* Description - Responsive width */}
                                                  <td className="px-4 py-3">
                                                    {editRowId === item.id && editRowKey === key ? (
                                                      <input
                                                        type="text"
                                                        value={editValues[item.id]?.[key] || description}
                                                        onChange={(e) => handleChanges(item.id, key, e.target.value)}
                                                        className="border border-gray-300 rounded-md p-2 bg-white w-full min-w-[300px]"
                                                      />
                                                    ) : (
                                                      <input
                                                        type="text"
                                                        value={description}
                                                        className="border border-gray-300 rounded-md p-2 bg-gray-100 w-full min-w-[300px]"
                                                        readOnly
                                                      />
                                                    )}
                                                  </td>

                                                  {/* Edit and Save Buttons */}
                                                  <td className="px-4 py-3 text-center">
                                                    {editRowId === item.id && editRowKey === key ? (
                                                      <button
                                                        onClick={() => handleSaveClicks(item.id, boardId)}
                                                        className="text-blue-500 hover:text-blue-700"
                                                        title="Save changes"
                                                      >
                                                        <FiSave size={16} />
                                                      </button>
                                                    ) : (
                                                      <button
                                                        onClick={() => {
                                                          setEditRowId(item.id);
                                                          setEditRowKey(key);
                                                          setEditValues((prev) => ({
                                                            ...prev,
                                                            [item.id]: { ...item.configuration_details },
                                                          }));
                                                        }}
                                                        className="text-blue-500 hover:text-blue-700"
                                                        title="Edit"
                                                      >
                                                        <FaPen size={16} />
                                                      </button>
                                                    )}
                                                  </td>
                                                </tr>
                                              )
                                            )}
                                          </tbody>
                                        </table>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })
                      ) : (
                        <tr>
                          <td className="px-4 py-3 text-center text-gray-500" colSpan={3}>
                            No data available for the selected board.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}


        {/* Modal for Editing Table Details */}
        {isModalOpen && (
          <div className="modal-overlays" style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0, 0, 0, 0.5)" }}>
            <div className="modals" style={{ backgroundColor: "#fff", margin: "50px auto", padding: "20px", width: "400px", borderRadius: "8px" }}>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Table Name</label>
                  <input
                    type="text"
                    name="tableName"
                    value={formData.tableName}
                    onChange={handleChange}
                    required
                    style={{ padding: "8px", width: "100%", borderRadius: "4px", border: "1px solid #ccc" }}
                  />
                </div>
                <div className="form-group">
                  <label>Table Description</label>
                  <input
                    type="text"
                    name="tableDescription"
                    value={formData.tableDescription}
                    onChange={handleChange}
                    required
                    style={{ padding: "8px", width: "100%", borderRadius: "4px", border: "1px solid #ccc" }}
                  />
                </div>
                <div className="modal-actionss" style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
                  <button type="submit" className="save-btns" style={{ padding: "8px 16px", backgroundColor: "#007bff", color: "#fff", border: "none", borderRadius: "4px" }}>
                    Save
                  </button>
                  <button
                    type="button"
                    className="close-btns"
                    onClick={handleCloseModal}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#6c757d",
                      color: "#fff",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isModalOpen && (
          <div className="fixed inset-0 flex items-center w-full h-full justify-center bg-black bg-opacity-50">
            <div className="bg-white p-6 rounded-lg shadow-lg  w-full h-full overflow-y-auto relative">
              <button
                onClick={handleCloseModal}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-xl"
              >
                ✖
              </button>
              <h2 className="text-xl font-bold mb-2">Run Your Prompt</h2>

              {/* Input Field */}
              <textarea
                className="w-full p-2 border rounded"
                placeholder="Type your prompt here..."
                value={newPromptName}
                rows={8}
                ref={textareaRef} // Attach the ref to the textarea
                onChange={(e) => setNewPromptName(e.target.value)}
              />

              {/* Action Buttons */}

              <div className="mt-4 flex justify-end space-x-2">

                <button
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  // className={styles.viewPromptsButton}
                  onClick={handleViewPromptsClick}
                >
                  View Prompts
                </button>
                <button onClick={handleRePrompt}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" disabled={isLoading}>
                  Reprompt
                </button>
                {/* {isLoading && <Spinner/>} Display spinner when loading */}
                {/* {isLoading && <Spinner />} */}
                <button
                  onClick={handleRunPrompt}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  disabled={!newPromptName.trim() || isLoading}
                >
                  Run
                </button>
                <button
                  onClick={handleSavePrompt}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  disabled={isLoading}
                >
                  Save
                </button>

              </div>

              {/* Modal Popup - Kept outside the flex container */}
              {/* {showPopup && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                  <div className="bg-white p-6 rounded-lg shadow-xl max-w-md mx-auto">
                    <h3 className="text-xl font-semibold mb-2">Instruction</h3>
                    <p className="mb-4">Please click "Reprompt" first and then "Run" for better insights.</p>
                    <button
                      onClick={closePopup}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                    >
                      Got it
                    </button>
                  </div>
                </div>
              )} */}

              {/* Single loading indicator that displays when any action is in progress */}
              {isLoading && (
                <div className="fixed top-4 right-4">
                  <Spinner />
                </div>
              )}

              {/* Only show the tabs if Run button is clicked */}
              {isRunClicked && runResult && (
                <div className="run-results mt-6">
                  {/* Tab buttons for navigation */}
                  <div className="tabs flex justify-end space-x-2 mb-4">
                    {['message', 'table', 'charts'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`tab-button px-4 py-2 rounded ${activeTab === tab ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                      >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                      </button>
                    ))}
                  </div>

                  {/* Tab Content */}
                  <div className="tab-content max-h-[60vh] overflow-y-auto">
                    {activeTab === 'message' && (
                      <div className="message-tab">
                        {runResult?.message && runResult.message.length > 0 ? (
                          <div>
                            <h4 className="font-medium text-lg">Message:</h4>
                            <p>{runResult.message[0]}</p>
                          </div>
                        ) : (
                          <p>No message found.</p>
                        )}
                      </div>
                    )}

                    {activeTab === 'table' && runResult.table && (
                      <div className="table-tab">
                        {runResult?.table && runResult.table.columns?.length > 0 ? (
                          <div className="mt-4">
                            <div className="flex justify-end">
                              <button
                                onClick={downloadExcel}
                                className="mb-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                              >
                                Download as excel
                              </button>
                            </div>
                            {/* <h4 className="font-medium text-lg">Table Data:</h4> */}
                            <div className="max-h-94 overflow-y-auto border border-gray-300 rounded">
                              <table className="min-w-full table-auto">
                                <thead>
                                  <tr>
                                    {runResult.table.columns.map((col, index) => (
                                      <th key={`header-${index}`} className="p-2 border-b text-left">
                                        {col}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {runResult.table.data.length > 0 ? (
                                    runResult.table.data.map((row, rowIdx) => (
                                      <tr key={`row-${rowIdx}`}>
                                        {row.map((cell, cellIdx) => (
                                          <td key={`cell-${rowIdx}-${cellIdx}`} className="p-2 border-b">
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))
                                  ) : (
                                    <tr key="no-data-row">
                                      <td
                                        colSpan={runResult.table.columns.length}
                                        className="text-center p-2"
                                      >
                                        No data available.
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ) : (
                          <p>No table data found.</p>
                        )}
                      </div>
                    )}

                    {activeTab === 'charts' && runResult.charts && (
                      <div className="charts-tab">
                        <div className="flex justify-end">
                          <button
                            onClick={() => setShowDownloadModal(true)}
                            className="mb-4 px-4 py-2 bg-blue-500 text-white rounded-md"
                          >
                            Download as PPT
                          </button>


                          {showDownloadModal && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                              <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
                                <h3 className="text-xl font-bold text-blue-700 mb-4">Download Report Options</h3>
                                <p className="mb-4">Please select the type of report you would like to download:</p>

                                <button
                                  onClick={() => {
                                    setShowDownloadModal(false);
                                    downloadPPT(false, 'limited');
                                  }}
                                  className="w-full mb-4 py-2 bg-blue-500 text-white rounded font-bold"
                                >
                                  Charts Only
                                </button>

                                <div className="border-t border-gray-200 pt-4 mb-4">
                                  <p className="font-bold mb-2">Include table data in report:</p>

                                  <div className="space-y-2 mb-4">
                                    <div className="flex items-center">
                                      <input
                                        type="radio"
                                        id="limitedRows"
                                        name="tableRows"
                                        value="limited"
                                        defaultChecked
                                        className="mr-2"
                                      />
                                      <label htmlFor="limitedRows">First 20 rows only</label>
                                    </div>

                                    <div className="flex items-center">
                                      <input
                                        type="radio"
                                        id="allRows"
                                        name="tableRows"
                                        value="all"
                                        className="mr-2"
                                      />
                                      <label htmlFor="allRows">All table rows</label>
                                    </div>
                                  </div>

                                  <button
                                    onClick={() => {
                                      const selectedOptionElement = document.querySelector('input[name="tableRows"]:checked');
                                      const selectedOption = selectedOptionElement ? (selectedOptionElement as HTMLInputElement).value : null;
                                      setShowDownloadModal(false);
                                      downloadPPT(true, selectedOption ?? 'limited');
                                    }}
                                    className="w-full py-2 bg-blue-700 text-white rounded font-bold"
                                  >
                                    Download Complete Report
                                  </button>
                                </div>

                                <button
                                  onClick={() => setShowDownloadModal(false)}
                                  className="w-full py-2 bg-gray-200 text-gray-800 rounded border border-gray-300"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                        {/* <p className="text-center">Charts will be displayed here.</p> */}

                        {/* Flex container for charts */}
                        <div className="my-4 flex flex-wrap justify-center gap-6">
                          {runResult.charts && runResult.charts.map((chart: ChartData, index: number) => {
                            switch (chart.chart_type) {
                              case 'pie':
                                return (
                                  <div key={`pie-chart-${index}`} className="w-full max-w-[400px] flex-1 chart-container">
                                    <h5 className="text-lg font-semibold text-center">Pie Chart</h5>
                                    <div style={{ height: "400px" }}>
                                      <Pie data={getPieData(chart)}
                                        options={{
                                          maintainAspectRatio: false,
                                          plugins: { legend: { display: true, position: "top" } }
                                        }}
                                      />
                                    </div>
                                    <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                                      <h6 className="text-md font-semibold mb-2">Insights:</h6>
                                      <ul className="list-disc list-inside">
                                        {chart.insight && chart.insight.map((insight, insightIndex) => (
                                          <li key={`pie-insight-${index}-${insightIndex}`} className="text-sm">
                                            {insight}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                );
                              case 'bar':
                                return (
                                  <div key={`bar-chart-${index}`} className="w-full max-w-[500px] flex-1 chart-container">
                                    <h5 className="text-lg font-semibold text-center">Bar Chart</h5>
                                    <div style={{ height: "400px" }}>
                                      <Bar
                                        data={getChartData(chart, 'bar')}
                                        options={{
                                          maintainAspectRatio: false,
                                          plugins: { legend: { display: true, position: "top" } },
                                          scales: { y: { beginAtZero: true } },
                                        }}
                                      />
                                    </div>
                                    <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                                      <h6 className="text-md font-semibold mb-2">Insights:</h6>
                                      <ul className="list-disc list-inside">
                                        {chart.insight && chart.insight.map((insight, insightIndex) => (
                                          <li key={`bar-insight-${index}-${insightIndex}`} className="text-sm">
                                            {insight}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                );
                              case 'line':
                                return (
                                  <div key={`line-chart-${index}`} className="w-full max-w-[500px] flex-1 chart-container">
                                    <h5 className="text-lg font-semibold text-center">Line Chart</h5>
                                    <div style={{ height: "400px" }}>
                                      <Line
                                        data={getChartData(chart, 'line')}
                                        options={{
                                          maintainAspectRatio: false,
                                          plugins: { legend: { display: true, position: "top" } },
                                          scales: { y: { beginAtZero: true } },
                                        }}
                                      />
                                    </div>
                                    <div className="mt-4 p-4 bg-gray-100 rounded-lg">
                                      <h6 className="text-md font-semibold mb-2">Insights:</h6>
                                      <ul className="list-disc list-inside">
                                        {chart.insight && chart.insight.map((insight, insightIndex) => (
                                          <li key={`line-insight-${index}-${insightIndex}`} className="text-sm">
                                            {insight}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                );
                              default:
                                return null;
                            }
                          })}
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              )}
            </div>
          </div>


        )}


        {activeTab === "master" && (
          <ExcelTableComponent boardId={boardId} />
        )}




        {/* {isUploadModalOpenMaster && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-medium mb-4">Upload Dataset</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Table Name
                </label>
                <input
                  type="text"
                  name="tableNameMaster"
                  value={tableNameMaster}
                  onChange={(e) => setTableNameMaster(e.target.value)}
                  required
                  className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File
                </label>
                <input
                  type="file"
                  accept=".csv,.xlsx,.json"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      setSelectedFileMaster(e.target.files[0]);
                    } else {
                      setSelectedFileMaster(null);
                    }
                  }}
                  className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setUploadModalOpenMaster(false);
                    setTableNameMaster(''); 
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleFileUpload}
                  disabled={!selectedFileMaster || !tableNameMaster}
                  className={`px-4 py-2 rounded-md text-sm font-medium text-white ${!selectedFileMaster || !tableNameMaster ? 'bg-blue-300' : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                >
                  Upload
                </button>
              </div>
            </div>
          </div>
        )} */}



        {/* Prompts Modal (Second Modal) */}
        {showPromptsModal && (
          <div className={styles.modalOverlay}>
            <div className={`${styles.promptsModal} ${styles.slideInLeft}`}>
              <div className={styles.modalHeader}>
                {/* <h3>Prompts</h3> */}

                <button
                  className={styles.closeButton}
                  onClick={handleClosePromptsModal}
                >
                  ×
                </button>
              </div>
              <div className={styles.modalContent}>
                {/* Search Bar in Header */}
                <div className={styles.searchContainer}>
                  <input
                    type="text"
                    placeholder="Search prompts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={styles.searchInput}
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className={styles.clearSearchButton}
                    >
                      ×
                    </button>
                  )}
                </div>
                {promptsLoading ? (
                  <div className={styles.loadingOverlay}>
                    <div className={styles.spinner}></div>
                  </div>
                ) : error ? (
                  <div className={styles.error}>{error}</div>
                ) : filteredPrompt.length === 0 ? (
                  <div className={styles.noResults}>
                    {searchTerm ? `No prompts found for "${searchTerm}"` : "No prompts found for this board."}
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className={styles.clearSearchLink}
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                ) : (
                  <div className={styles.promptContainer}>
                    {/* Search Results Info */}
                    {searchTerm && (
                      <div className={styles.searchResultsInfo}>
                        <span>Found {filteredPrompt.length} prompt{filteredPrompt.length !== 1 ? 's' : ''} for "{searchTerm}"</span>
                        <button
                          onClick={() => setSearchTerm('')}
                          className={styles.clearSearchLink}
                        >
                          Clear search
                        </button>
                      </div>
                    )}

                    {/* Scrollable Prompts List */}
                    <div className={styles.scrollablePrompts}>
                      {filteredPrompts.map((prompt, index) => (
                        <div
                          key={prompt.id || index}
                          className={styles.promptCard}
                          onClick={() => handlePromptClick(prompt)}
                        >
                          <div className={styles.promptNumber}>
                            {index + 1}. {/* Display the prompt number */}
                          </div>
                          <h4>{prompt.prompt_title}</h4>
                          <p>{prompt.prompt_text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "timeline" && (
          <TimelineSettings boardId={boardId ?? ""} />
        )}

        {activeTab === "parameters" && (
          <ParameterSettings boardId={boardId ?? ""} />
        )}

        {activeTab === "tally" && (
          <TallySetting />
        )}

        {/* {activeTab === "timeline" && (
          <div>
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Items</h2>
                <button
                  className="px-3 py-1 bg-white border border-gray-300 rounded-md flex items-center shadow-sm hover:bg-gray-50"
                  onClick={() => setNewItemMode(true)}
                >
                  <PlusIcon className="h-4 w-4 mr-1" /> New
                </button>
              </div>

              <div className="bg-white border rounded-md shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-8">
                        <input type="checkbox" className="h-4 w-4 rounded border-gray-300" />
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {/* Sample data row - you'll replace this with actual data from your backend */}
        {/* <tr>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input type="checkbox" className="h-4 w-4 rounded border-gray-300" />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">Sample Item</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button onClick={() => handleEditItem(1)} className="text-blue-600 hover:text-blue-900">
                            <FaPen className="h-5 w-5" />
                          </button>
                          <button onClick={() => handleDeleteItem(1)} className="text-red-600 hover:text-red-900">
                            <FaTrash className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr> */}

        {/* New item row */}
        {/* {newItemMode && (
                      <tr>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input type="checkbox" className="h-4 w-4 rounded border-gray-300" disabled />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="text"
                            className="border rounded px-2 py-1 w-full"
                            placeholder="Enter name"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button onClick={handleAddItem} className="text-green-600 hover:text-green-900">
                              <CheckIcon className="h-5 w-5" />
                            </button>
                            <button onClick={() => setNewItemMode(false)} className="text-red-600 hover:text-red-900">
                              <FaTrash className="h-5 w-5" />
                            </button>
                            <button onClick={() => setIsNewItemDropdownOpen(!isNewItemDropdownOpen)} className="text-blue-600 hover:text-blue-900">
                              {isNewItemDropdownOpen ? (
                                <ChevronUpIcon className="h-5 w-5" /> // Arrow Up icon
                              ) : (
                                <ChevronDownIcon className="h-5 w-5" /> // Arrow Down icon
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )} */}

        {/* Dropdown row */}
        {/* {isNewItemDropdownOpen && (
                      <>
                        <tr className="absolute bg-white border rounded-md shadow-md p-4 w-[950px] mt-1 z-10">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Key
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Value
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {dropdownRows.map((row, index) => (
                                  <tr key={index}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <input
                                        type="text"
                                        className="border rounded px-2 py-1 w-40"
                                        placeholder="Enter key"
                                        value={row.key}
                                        onChange={(e) => handleDropdownInputChange(index, 'key', e.target.value)}
                                      />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      <input
                                        type="text"
                                        className="border rounded px-2 py-1 w-40"
                                        placeholder="Enter value"
                                        value={row.value}
                                        onChange={(e) => handleDropdownInputChange(index, 'value', e.target.value)}
                                      />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                      <div className="flex justify-end space-x-2">
                                        <button onClick={() => handleEditDropdownItem(index)} className="text-blue-600 hover:text-blue-900">
                                          <FaPen className="h-5 w-5" />
                                        </button>
                                        <button onClick={() => handleDeleteDropdownItem(index)} className="text-red-600 hover:text-red-900">
                                          <FaTrash className="h-5 w-5" />
                                        </button>
                                        <button
                                          onClick={handleAddDropdownRow}
                                          className="text-green-600 hover:text-green-900 flex items-center"
                                        >
                                          <PlusIcon className="h-5 w-5 mr-1" /> Add Row
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}

                              </tbody>
                            </table>
                          </td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )} */}
      </div>
    </div >
  );




}


function hsl(hue: number, saturation: number, lightness: number) {
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}
