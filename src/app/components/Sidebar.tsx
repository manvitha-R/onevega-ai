


"use client";

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { UrlObject, format } from 'url';
import Link from 'next/link';
import Image from 'next/image';
import {
  LayoutDashboard,
  ChevronDown,
  ChevronRight,
  Plus,
  Edit2,
  Trash2,
  ChartLine,
  ChevronLeft,
  X,
  User,
  NotebookText,
  Edit3,
  Upload,
  Menu,
  Settings,
  LogOut,
  Building2,
  Users,
  UserCheck,
  Shield,
  Calendar,
  ChevronUp,
  ChartColumnDecreasing,
  Search
} from 'lucide-react';
import Popup from "./Popup";
import axios from 'axios';
import Spinner from './Spinner';
import './Toast.css';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Define interfaces for our data structures
interface Board {
  name: string;
  is_active: boolean;
  path?: string;
}

interface MainBoard {
  id(id: string): React.Key | null | undefined;
  main_board_id: string;
  name: string;
  boards: {
    [key: string]: Board;
  };
}

type SelectedBoard = {
  mainBoardId: string;
  boardId?: string;
  boardName?: string;
} | null;

interface Collection {
  collection_name: string;
  id: string;
  name: string;
}

interface SidebarProps {
  clientUserId: string | number;
}

interface UserData {
  email: string;
  userId: string;
  userRole: string;
  userName: string;
}

const Sidebar: React.FC<SidebarProps> = ({ }) => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(isSidebarOpen ? 320 : 80);
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showSubMenu, setShowSubMenu] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Mobile states
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Logo edit modal states
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [logoDescription, setLogoDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [currentLogo, setCurrentLogo] = useState<string | null>(null);

  const [clientUserId, setClientUserId] = useState<string | null>(null);
  const [loadingMainBoard, setLoadingMainBoard] = useState<string | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, setActiveCollectionId] = useState<string | null>(null);
  const [selectedBoard, setSelectedBoard] = useState<SelectedBoard>(null);
  const [navItems, setNavItems] = useState<MainBoard[]>([]);
  const [activeMainBoard, setActiveMainBoard] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mainBoardName, setMainBoardName] = useState("");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [, setMainBoardId] = useState(null);
  const [, setNotification] = useState<{
    isOpen: boolean;
    message: string;
    type: 'info' | 'success' | 'error';
  }>({
    isOpen: false,
    message: '',
    type: 'info'
  });

  const [confirmation, setConfirmation] = useState({
    isOpen: false,
    message: '',
    boardId: '',
    mainBoardId: ''
  });

  // New state for hover effects
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [userData, setUserData] = useState<UserData>({
    email: "",
    userId: "",
    userRole: "",
    userName: "",
  });
  const [isMounted, setIsMounted] = useState(false);

  // Enhanced search functionality states
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL; 
    
  const EXCEL_API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Set mounted state to true after component mounts
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Mobile detection and handling
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      
      // On mobile, collapse sidebar and reset width
      if (mobile) {
        setIsSidebarOpen(false);
        setSidebarWidth(0);
      } else {
        // On desktop, restore sidebar
        setIsSidebarOpen(true);
        setSidebarWidth(320);
        setIsMobileMenuOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobile && isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobile, isMobileMenuOpen]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobile && isMobileMenuOpen && sidebarRef.current && 
          !(sidebarRef.current as HTMLElement).contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMobile, isMobileMenuOpen]);

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Close mobile menu (used when navigating)
  const closeMobileMenu = () => {
    if (isMobile) {
      setIsMobileMenuOpen(false);
    }
  };

  // Define admin navigation items for search
  const adminNavigationItems = [
    { id: 'users', label: 'User', href: '/UserList' },
    { id: 'roles', label: 'Role', href: '/RoleList' },
    { id: 'board-assignment', label: 'Assign Boards to Roles', href: '/BoardRoleAssignment' },
    { id: 'user-assignment', label: 'Assign User to Roles', href: '/UserRoleAssignment' }
  ];

  // Enhanced filter navigation items based on search query with auto-expansion
  const filteredNavItems = useMemo(() => {
    if (!searchQuery.trim()) {
      return navItems;
    }

    const query = searchQuery.toLowerCase();
    const matchingMainBoards = new Set<string>();

    const filtered = navItems.map(item => {
      const mainBoardMatches = item.name.toLowerCase().includes(query);

      // Filter boards that match the search
      const matchingBoards: { [key: string]: Board } = {};
      let hasBoardMatches = false;

      Object.entries(item.boards).forEach(([boardId, board]) => {
        if (board.is_active && board.name.toLowerCase().includes(query)) {
          matchingBoards[boardId] = board;
          hasBoardMatches = true;
        }
      });

      // If main board matches, show all its active boards
      if (mainBoardMatches) {
        Object.entries(item.boards).forEach(([boardId, board]) => {
          if (board.is_active) {
            matchingBoards[boardId] = board;
          }
        });
      }

      // If there are matches, include this main board and mark it for expansion
      if (mainBoardMatches || hasBoardMatches) {
        matchingMainBoards.add(item.main_board_id);
        return {
          ...item,
          boards: mainBoardMatches ?
            // If main board matches, show all active boards
            Object.fromEntries(
              Object.entries(item.boards).filter(([, board]) => board.is_active)
            ) :
            // Otherwise, show only matching boards
            matchingBoards
        };
      }

      return null;
    }).filter(Boolean) as MainBoard[];

    return filtered;
  }, [navItems, searchQuery]);

  // Filter admin navigation items based on search query
  const filteredAdminItems = useMemo(() => {
    if (!searchQuery.trim()) {
      return adminNavigationItems;
    }

    const query = searchQuery.toLowerCase();
    return adminNavigationItems.filter(item =>
      item.label.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // Auto-expand main boards when search finds matching content
  useEffect(() => {
    if (searchQuery.trim() && filteredNavItems.length > 0) {
      // Auto-expand all main boards that have matching content
      const mainBoardsToExpand = filteredNavItems.map(item => item.main_board_id);
      if (mainBoardsToExpand.length > 0) {
        // Set the first matching main board as active to show its dropdown
        setActiveMainBoard(mainBoardsToExpand[0]);
      }
    }
    // Don't collapse when search is cleared to maintain user experience
  }, [filteredNavItems, searchQuery]);

  // Focus search input when search is opened
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  // Toggle search visibility
  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setSearchQuery('');
    }
  };

  // Clear search and reset expansion
  const clearSearch = () => {
    setSearchQuery('');
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  // Handle search input with immediate effect
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
  }, []);

  // Load user data from storage after component mounts
  useEffect(() => {
    if (!isMounted || typeof window === 'undefined') return;

    try {
      // First try to get from sessionStorage (email/password login)
      const sessionData = sessionStorage.getItem('currentUserData');
      if (sessionData) {
        const parsedData = JSON.parse(sessionData);
        setUserData({
          email: parsedData.email || "",
          userId: parsedData.userId || "",
          userRole: parsedData.userRole || "",
          userName: parsedData.userName || "",
        });
        return;
      }

      // Fallback to localStorage (OTP login)
      const localStorageData = {
        email: localStorage.getItem('loggedInUserEmail') || "",
        userId: localStorage.getItem('loggedInUserId') || "",
        userRole: localStorage.getItem('loggedInUserRole') || "",
        userName: localStorage.getItem('loggedInUserName') || "",
      };

      if (localStorageData.userId) {
        setUserData(localStorageData);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }, [isMounted]);

  const toggleUserDropdown = () => {
    setShowUserDropdown(!showUserDropdown);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: { target: any; }) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowUserDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Logo edit modal handlers
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  // Function to fetch current logo from API
  const fetchCurrentLogo = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/logo?skip=0&limit=100`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'X-API-Key': 'xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp',
        },
      });

      if (response.ok) {
        const logos = await response.json();
        console.log('Fetched logos:', logos);

        if (logos && logos.length > 0) {
          const latestLogo = logos[0];

          if (latestLogo.id) {
            await testLogoEndpoint(latestLogo.id);
          }
        } else {
          console.log('No logos found');
          setCurrentLogo(null);
        }
      } else {
        console.log('No logos found or API error');
        setCurrentLogo(null);
      }
    } catch (error) {
      console.error('Error fetching current logo:', error);
      setCurrentLogo(null);
    }
  };

  const testLogoEndpoint = async (logoId: string) => {
    try {
      console.log('Testing logo endpoint for ID:', logoId);

      const response = await fetch(`${API_BASE_URL}/logo/${logoId}`, {
        method: 'GET',
        headers: {
          'X-API-Key': 'xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp',
        },
      });

      console.log('Logo endpoint response status:', response.status);

      if (response.ok) {
        const contentType = response.headers.get('content-type');

        if (contentType && contentType.startsWith('image/')) {
          const logoUrl = `${API_BASE_URL}/logo/${logoId}`;
          console.log('✅ Logo endpoint returns image, setting URL:', logoUrl);
          setCurrentLogo(logoUrl);
        } else {
          const data = await response.text();
          console.log('Logo endpoint response data:', data);

          try {
            const jsonData = JSON.parse(data);
            if (jsonData.url || jsonData.file_path || jsonData.download_url) {
              const logoUrl = jsonData.url || jsonData.file_path || jsonData.download_url;
              console.log('✅ Got logo URL from JSON response:', logoUrl);
              setCurrentLogo(logoUrl);
            }
          } catch (e) {
            console.log('Response is not JSON:', data);
          }
        }
      } else {
        console.log('❌ Logo endpoint failed with status:', response.status);
        setCurrentLogo(null);
      }
    } catch (error) {
      console.error('Error testing logo endpoint:', error);
      setCurrentLogo(null);
    }
  };

  const handleLogoSubmit = async () => {
    if (!selectedFile) {
      toast.error('Please select a file');
      return;
    }

    setIsUploading(true);

    try {
      const localUrl = await saveFileLocally(selectedFile);

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('description', logoDescription);

      setCurrentLogo(localUrl);

      const response = await fetch(`${API_BASE_URL}/logo`, {
        method: 'POST',
        headers: {
          'X-API-Key': 'xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp',
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        toast.success('Logo updated successfully!');
        handleLogoCancel();

        localStorage.setItem('currentLogoFile', JSON.stringify({
          localUrl,
          filename: selectedFile.name,
          uploadDate: new Date().toISOString(),
          backendId: result.id || null
        }));
      } else {
        const errorText = await response.text();
        console.error('Upload failed with status:', response.status);

        let errorMessage = 'Upload failed. Please try again.';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorData.detail || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }

        toast.error(`Upload failed: ${errorMessage}`);
        setCurrentLogo(null);
      }
    } catch (error) {
      console.error('Network error uploading file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Please check your connection and try again.';
      toast.error(`Network error: ${errorMessage}`);
      setCurrentLogo(null);
    } finally {
      setIsUploading(false);
    }
  };

  const saveFileLocally = async (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        resolve(result);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleLogoCancel = () => {
    setIsLogoModalOpen(false);
    setSelectedFile(null);
    setLogoDescription('');
  };

  const toggleSidebar = () => {
    const newWidth = sidebarWidth > 100 ? 80 : 320;
    setSidebarWidth(prevWidth => prevWidth > 100 ? 80 : 320);
    setIsSidebarOpen(newWidth > 100);
  };

  const startResizing = (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    setIsResizing(true);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResizing);
  };

  const handleMouseMove = (e: { clientX: any; }) => {
    if (isResizing) {
      const newWidth = e.clientX;
      if (newWidth >= 80 && newWidth <= 400) {
        setSidebarWidth(newWidth);
        setIsSidebarOpen(newWidth > 100);
      }
    }
  };

  const stopResizing = () => {
    setIsResizing(false);
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', stopResizing);
  };

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userDataString = sessionStorage.getItem('currentUserData');
      if (userDataString) {
        try {
          const userData = JSON.parse(userDataString);
          setUserRole(userData.userRole);
          setClientUserId(userData.userId);
          console.log("User Role from sessionStorage:", userData.userRole);
        } catch (error) {
          console.error("Error parsing user data from sessionStorage:", error);
        }
      }
    }

    loadStoredLogo();
  }, []);

  const loadStoredLogo = () => {
    try {
      const storedLogo = localStorage.getItem('currentLogoFile');
      if (storedLogo) {
        const logoData = JSON.parse(storedLogo);
        console.log('Found stored logo:', logoData);

        setCurrentLogo(logoData.localUrl);

        const imgElement = new window.Image();
        imgElement.onload = () => {
          console.log('✅ Stored logo is still valid');
        };
        imgElement.onerror = () => {
          console.log('❌ Stored logo is no longer valid, trying to fetch from API');
          fetchCurrentLogo();
        };
        imgElement.src = logoData.localUrl;
      } else {
        fetchCurrentLogo();
      }
    } catch (error) {
      console.error('Error loading stored logo:', error);
      fetchCurrentLogo();
    }
  };

  React.useEffect(() => {
    console.log("Confirmation state changed:", confirmation);
  }, [confirmation]);

  useEffect(() => {
    if (activeMainBoard) {
      router.push("/Dashboard");
    }
  }, [activeMainBoard]);

  const handleSave = async () => {
    try {
      if (!mainBoardName.trim()) {
        toast.error("Please enter a name for the main board.");
        return;
      }

      let currentUserData: { userId?: string } = {};
      if (typeof window !== 'undefined') {
        const storedData = sessionStorage.getItem('currentUserData');
        currentUserData = storedData ? JSON.parse(storedData) : {};
      }

      const clientUserId = currentUserData.userId;

      if (!clientUserId) {
        toast.error("User not found. Please log in again.");
        return;
      }

      const url = `${API_BASE_URL}/main-boards/?client_user_id=${clientUserId}`;

      const requestBody = {
        client_user_id: parseInt(clientUserId),
        main_board_type: "ANALYSIS",
        name: mainBoardName,
      };

      const response = await fetch(url, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
         "X-API-Key": EXCEL_API_KEY
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Error saving main board:", data);
        toast.error(`Failed to save the main board: ${JSON.stringify(data)}`);
        return;
      }

      console.log("Main board saved successfully:", data);
      toast.success("Main board saved successfully!");

      setMainBoardName("");
      setMainBoardId(data.id);
      setIsModalOpen(false);

      await fetchNavItems();
      router.push("/Container");
    } catch (error) {
      console.error("Error:", error);
      toast.error("An error occurred. Please check your connection or try again later.");
    }
  };

  const generateDynamicPage = async (mainBoardId: string, boardId: string, boardName: string) => {
    try {
      let currentUserData: { userId?: string } = {};
      if (typeof window !== 'undefined') {
        const storedData = sessionStorage.getItem('currentUserData');
        currentUserData = storedData ? JSON.parse(storedData) : {};
      }

      const userId = currentUserData.userId;
      if (!userId) {
        throw new Error("User not found. Please log in again.");
      }

      const response = await fetch(
        `${API_BASE_URL}/main-boards/boards/?user_id=${userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
           "X-API-Key": EXCEL_API_KEY
          },
          body: JSON.stringify({
            main_board_id: mainBoardId,
            board_id: boardId,
            name: boardName,
          }),
        }
      );

      if (!response.ok) {
        const errorBody = await response.text();
        console.error("Server error:", errorBody);
        throw new Error(`Failed to create dynamic page: ${response.status}`);
      }

      const pageData = await response.json();

      setNavItems((prevItems) =>
        prevItems.map((item) =>
          item.main_board_id === mainBoardId
            ? {
              ...item,
              boards: {
                ...item.boards,
                [boardId]: {
                  ...item.boards[boardId],
                  path: pageData.path,
                },
              },
            }
            : item
        )
      );

      return pageData.path;
    } catch (error) {
      console.error("Error creating dynamic page:", error);
      return null;
    }
  };

  const handleCreateBoard = async (boardData: { mainBoardId: string; boardName: string }) => {
    try {
      const userId = sessionStorage.getItem("loggedInUserId");
      if (!userId) {
        toast.error("User ID not found. Please log in again.");
        throw new Error("User ID not found. Please log in again.");
      }

      const response = await fetch(
        `${API_BASE_URL}/main-boards/boards/?user_id=${userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": EXCEL_API_KEY
          },
          body: JSON.stringify({
            main_board_id: boardData.mainBoardId,
            name: boardData.boardName,
          }),
        }
      );

      if (!response.ok) {
        const errorBody = await response.text();
        console.error("Server error:", errorBody);
        toast.error(`Failed to create board: ${response.status}`);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const newBoard = await response.json();
      toast.success("Board created successfully!");

      setActiveBoardId(newBoard.boardId);
      setActiveTab("prompts");

      router.push("/Container");

      return newBoard;
    } catch (error) {
      console.error("Board creation error:", error);
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
      throw error;
    }
  };

  const handleDeleteMainBoard = async (e: React.MouseEvent, mainBoardId: string, mainBoardName: string) => {
    e.stopPropagation();

    toast.info(
      <div>
        <p>Are you sure you want to delete <strong>{mainBoardName}</strong>?<br /> This action cannot be undone.</p>
        <div className="toast-actions">
          <button
            onClick={() => {
              deleteMainBoard(mainBoardId);
              toast.dismiss();
            }}
            className="confirm-btn"
          >
            Confirm
          </button>
          <button
            onClick={() => toast.dismiss()}
            className="cancel-btn"
          >
            Cancel
          </button>
        </div>
      </div>,
      {
        autoClose: false,
        closeButton: true,
        closeOnClick: false,
        draggable: false,
      }
    );
  };

  const [deletingBoards, setDeletingBoards] = useState<{ [key: string]: boolean }>({});

  const deleteMainBoard = async (mainBoardId: string) => {
    try {
      setDeletingBoards(prev => ({ ...prev, [mainBoardId]: true }));

      const response = await fetch(`${API_BASE_URL}/main-boards/main_board_delete_cascade/${mainBoardId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-API-Key': 'xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp',
        }
      });

      if (response.ok) {
        toast.success("Main board deleted successfully");
        setRefreshTrigger(prev => prev + 1);

        if (activeMainBoard === mainBoardId) {
          setActiveMainBoard('');
        }
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to delete main board");
      }
    } catch (error) {
      console.error("Error deleting main board:", error);
      toast.error("An error occurred while deleting the main board");
    } finally {
      setDeletingBoards(prev => {
        const updated = { ...prev };
        delete updated[mainBoardId];
        return updated;
      });
    }
  };

  const handlePlusClick = (
    event: React.MouseEvent<SVGSVGElement, MouseEvent>,
    mainBoardId: string) => {
    event.stopPropagation();
    setSelectedBoard({ mainBoardId });
    setShowModal(true);
  };

  const handleEditClick = (boardId: string, mainBoardId: string) => {
    if (!Array.isArray(navItems)) {
      console.error("navItems is not an array");
      return;
    }

    const mainBoard = navItems.find((item) => item.main_board_id === mainBoardId);

    if (!mainBoard) {
      console.error("Main board not found");
      return;
    }

    if (typeof mainBoard.boards !== "object" || mainBoard.boards === null) {
      console.error("Boards is not an object");
      return;
    }

    const boardData = mainBoard.boards[boardId];

    if (!boardData) {
      console.error("Board not found");
      return;
    }

    setSelectedBoard({
      mainBoardId,
      boardId,
      boardName: boardData.name,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedBoard(null);
  };

  const handleDelete = async (boardId: string, mainBoardId: string, boardName: string) => {
    // Create a custom toast component
    const ConfirmToast = ({ closeToast }: { closeToast: () => void }) => (
      <div className="p-4 bg-white rounded-lg shadow-lg">
        <p className="text-gray-800 mb-4">
          Are you sure you want to delete <strong>{boardName}</strong>?
        </p>
        <div className="flex justify-end space-x-2">
          <button
            onClick={() => {
              closeToast();
            }}
            className="px-4 py-2 bg-gray-200 text-gray-800 hover:bg-gray-300 rounded"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              closeToast();
              try {
                let currentUserData: { userId?: string } = {};
                if (typeof window !== 'undefined') {
                  const storedData = sessionStorage.getItem('currentUserData');
                  currentUserData = storedData ? JSON.parse(storedData) : {};
                }

                const userId = currentUserData.userId;
                if (!userId) {
                  toast.error("User not found. Please log in again.");
                  return;
                }

                const url = `${API_BASE_URL}/main-boards/boards/${boardId}?user_id=${userId}`;

                const response = await fetch(url, {
                  method: 'DELETE',
                  headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-API-Key': 'xxAJf365FZZidPt496lk9M2XDbvQCMKevOSuBgx2k6BAjp3ALe4vLTjXtcmgatoQtvsSLED3lx7zEgyHcohd1Wa2iJWTlukzQTuauvTbGYjSgMtFq5AUQLuAcMW44mp',
                  },
                });

                if (!response.ok) {
                  const errorData = await response.json();
                  throw new Error(errorData.message || "Failed to delete board");
                }

                setNavItems((prevNavItems) =>
                  prevNavItems.map((item) =>
                    item.main_board_id === mainBoardId
                      ? {
                        ...item,
                        boards: Object.fromEntries(
                          Object.entries(item.boards).filter(([key]) => key !== boardId)
                        )
                      }
                      : item
                  )
                );

                toast.success("Board deleted successfully!");
              } catch (error) {
                console.error('Error deleting board:', error);
                toast.error(error instanceof Error ? error.message : "An error occurred while deleting the board.");
              }
            }}
            className="px-4 py-2 bg-red-500 text-white hover:bg-red-600 rounded"
          >
            Delete
          </button>
        </div>
      </div>
    );

    // Display the confirmation toast
    toast(<ConfirmToast closeToast={function (): void {
      throw new Error('Function not implemented.');
    }} />, {
      position: 'top-center',
      autoClose: false,
      closeButton: false,
      closeOnClick: false,
      draggable: false,
      className: '!bg-transparent !shadow-none',
    });
  };

  const fetchNavItems = useCallback(async () => {
    try {
      console.log("Attempting to fetch nav items...");

      const userDataString = sessionStorage.getItem('currentUserData');
      console.log("User data string from sessionStorage:", userDataString);

      if (!userDataString) {
        console.error("User session data not found. Please log in again.");

        const localStorageUserId = localStorage.getItem("loggedInUserId");
        console.log("Fallback - checking localStorage userId:", localStorageUserId);

        if (localStorageUserId) {
          console.log("Using fallback userId from localStorage");

          const response = await fetch(
            `${API_BASE_URL}/main-boards/get_all_info_tree?client_user_id=${localStorageUserId}`,
            {
              method: "GET",
              headers: {
                Accept: "application/json",
                "X-API-Key": EXCEL_API_KEY
              },
              cache: "no-store",
            }
          );

          if (response.ok) {
            const data = await response.json();
            console.log("Navigation items fetched successfully (fallback):", data);
            setNavItems(data);
            return;
          }
        }

        toast.error("User session data not found. Please log in again.");
        return;
      }

      const userData = JSON.parse(userDataString);
      console.log("Parsed user data:", userData);

      console.log("Available fields:", Object.keys(userData));
      console.log("userId field:", userData.userId);
      console.log("user_id field:", userData.user_id);
      console.log("id field:", userData.id);

      const clientUserId = userData.userId || userData.user_id || userData.id;

      if (!clientUserId) {
        console.error("User ID not found in session data. Please log in again.");
        toast.error("User ID not found. Please log in again.");
        return;
      }

      console.log("Fetching navigation items for user ID:", clientUserId);

      const response = await fetch(
        `${API_BASE_URL}/main-boards/get_all_info_tree?client_user_id=${clientUserId}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            "X-API-Key": EXCEL_API_KEY
          },
          cache: "no-store",
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log("Navigation items fetched successfully:", data);
        setNavItems(data);
      } else {
        console.error("Failed to fetch main boards and boards:", response.statusText);
        toast.error("Failed to load navigation data");
      }
    } catch (error) {
      console.error("Error fetching main boards and boards:", error);
      toast.error("Error loading navigation data");
    }
  }, []);

  useEffect(() => {
    fetchNavItems();
  }, [fetchNavItems, refreshTrigger]);

  const forceRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  useEffect(() => {
    fetchCollections();
  }, []);

  const toggleMainBoard = (mainBoardId: string) => {
    setActiveMainBoard(prevState => prevState === mainBoardId ? null : mainBoardId);
    setShowSubMenu(false);
  };

  const handleLogout = () => {
    closeMobileMenu();
    router.push('/');
  };

  const handleBoardClick = async (boardId: string) => {
    setActiveBoardId(boardId);
    closeMobileMenu(); // Close mobile menu when clicking a board

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error fetching board details:', error);
      toast.error('Error loading board details');
    }
  };

  const toggleSubMenu = async () => {
    setShowSubMenu(!showSubMenu);

    if (!showSubMenu && collections.length === 0) {
      try {
        await fetchCollections();
      } catch (error) {
        setError("Failed to load collections");
      }
    }
  };

  const openAddDialog = (e: { stopPropagation: () => void; }) => {
    e.stopPropagation();
    setShowAddDialog(true);
  };

  const closeAddDialog = () => {
    setShowAddDialog(false);
    setNewCollectionName('');
    setError(null);
  };

  const fetchCollections = async () => {
    try {
      const response = await axios.get('http://143.110.180.27:8000/collections');
      console.log('Fetched collections:', response.data);
      setCollections(response.data);
    } catch (err) {
      console.error('Error fetching collections:', err);
      setError('Failed to load collections');
    }
  };

  const createCollection = async () => {
    if (!newCollectionName.trim()) {
      setError('Collection name cannot be empty');
      return;
    }

    setError(null);

    try {
      const response = await axios.post('http://143.110.180.27:8000/collections', {}, {
        params: {
          collection_name: newCollectionName.trim()
        }
      });

      console.log('Collection created:', response.data);

      const newCollection = response.data;
      const updatedCollections = [...collections, newCollection];
      setCollections(updatedCollections);

      closeAddDialog();

      const url: UrlObject = {
        pathname: '/chat',
        query: { collection_id: newCollection.id }
      };
      router.push(format(url));
      setActiveCollectionId(newCollection.id);

    } catch (err) {
      console.error('Error creating collection:', err);

      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.detail || 'Failed to create collection');
      } else {
        setError('Network error. Please try again.');
      }
    }
  };

  const handleCollectionClick = (collection: Collection) => {
    console.log('Selected collection:', collection);
  };

  // Navigation items with icons - maintaining original order
  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      href: '/Dashboard',
      isVisible: true
    }
  ];

  return (
    <>
      {/* Mobile Menu Button - Fixed Position */}
      {isMobile && (
        <button
          onClick={toggleMobileMenu}
          className="fixed top-4 left-4 z-50 p-3 bg-blue-600 text-white rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      )}

      {/* Mobile Overlay */}
      {isMobile && isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={closeMobileMenu}
        />
      )}

      {/* Sidebar Container */}
      <div
        ref={sidebarRef}
        className="h-screen bg-white text-black flex flex-col transition-all duration-300 shadow-2xl"
        style={{
          position: isMobile ? 'fixed' : 'relative',
          left: isMobile ? (isMobileMenuOpen ? 0 : '-100%') : 0,
          top: isMobile ? 0 : 'auto',
          width: isMobile ? '85%' : `${sidebarWidth}px`,
          maxWidth: isMobile ? '320px' : 'none',
          zIndex: isMobile ? 45 : 'auto',
          transition: isMobile ? 'left 0.3s ease-in-out' : 'width 0.3s',
          backgroundColor: '#ffffff',
        }}
      >
        <ToastContainer
          position="top-center"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable={false}
          pauseOnHover
          className="z-50"
        />

        {/* Header Section with Logo, Search, and Toggle */}
        <div className="relative bg-white border-b border-blue-500/50 shadow-lg" style={{ backgroundColor: '#ffffff' }}>
          <div className="p-4 flex justify-between items-center">
            {/* Logo Section */}
            {(isSidebarOpen || isMobile) && (
              <div className="relative group flex-1 min-w-0">
                {currentLogo ? (
                  <div className="relative">
                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-blue-400/20">
                      <img
                        src={currentLogo}
                        alt="GBUSINESS.AI Logo"
                        width={120}
                        height={40}
                        className="object-contain max-h-10"
                        onError={(e) => {
                          console.error('Logo failed to load:', currentLogo);
                          setCurrentLogo(null);
                        }}
                        onLoad={() => {
                          console.log('Logo loaded successfully:', currentLogo);
                        }}
                      />
                    </div>
                    {/* Edit Button */}
                    <button
                      onClick={() => setIsLogoModalOpen(true)}
                      className="absolute -top-1 -right-1 p-1.5 bg-blue-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-blue-500 hover:scale-110 shadow-lg"
                      title="Edit Logo"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  /* No logo state */
                  <div className="flex items-center justify-center w-[140px] h-[50px] border-2 border-dashed border-blue-400/40 rounded-xl bg-blue-800/30 hover:bg-blue-700/40 transition-colors group">
                    <button
                      onClick={() => setIsLogoModalOpen(true)}
                      className="flex flex-col items-center text-black hover:text-black transition-colors"
                      title="Upload Logo"
                    >
                      <Upload className="w-5 h-5 mb-1" />
                      <span className="text-xs font-medium">Upload Logo</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Sidebar Toggle Button - Only on Desktop */}
            {!isMobile && (
              <button
                onClick={toggleSidebar}
                className="p-2.5 text-black hover:bg-blue-700/50 focus:outline-none rounded-lg transition-all duration-200 hover:scale-105"
                title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              >
                {isSidebarOpen ? <ChevronLeft className="w-5 h-5 text-black" /> : <ChevronRight className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Create Main Board Button */}
        {(isSidebarOpen || isMobile) && userRole?.toLowerCase() === 'admin' && (
          <div className="p-4">
            <button
              onClick={() => {
                setIsModalOpen(true);
                closeMobileMenu();
              }}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 px-4 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group"
            >
              <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
              Create Main Board
            </button>
          </div>
        )}

        {/* Enhanced Search Bar */}
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full py-3 pl-10 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black bg-white shadow-sm transition-all duration-200"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full p-1 transition-all duration-200"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="px-4 pb-4">
            {/* Search Results Info */}
            {searchQuery && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-blue-800">
                    <span className="font-medium">
                      {filteredNavItems.length +
                        filteredAdminItems.length +
                        (searchQuery.trim() && "dashboard".includes(searchQuery.toLowerCase()) ? 1 : 0)
                      }
                    </span> results for "{searchQuery}"
                  </p>
                  <button
                    onClick={clearSearch}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:bg-blue-100 px-2 py-1 rounded transition-all duration-200"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {/* Main Navigation Items */}
            <div className="space-y-1 mb-6">
              {/* Dashboard - Show when no search OR when search matches "Dashboard" */}
              {(!searchQuery.trim() || "dashboard".includes(searchQuery.toLowerCase())) && (
                <Link
                  href="/Dashboard"
                  onClick={closeMobileMenu}
                  className="flex items-center p-3 rounded-lg cursor-pointer transition-all duration-200 group hover:bg-blue-700/40 hover:shadow-md"
                  onMouseEnter={() => setHoveredItem('dashboard')}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <LayoutDashboard className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" />
                  {(isSidebarOpen || isMobile) && (
                    <span className="ml-3 font-medium text-sm group-hover:text-black-100">
                      {searchQuery && "dashboard".includes(searchQuery.toLowerCase()) ? (
                        <span
                          dangerouslySetInnerHTML={{
                            __html: "Dashboard".replace(
                              new RegExp(`(${searchQuery})`, 'gi'),
                              '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
                            )
                          }}
                        />
                      ) : (
                        "Dashboard"
                      )}
                    </span>
                  )}
                  {/* Tooltip for collapsed state */}
                  {!isSidebarOpen && !isMobile && hoveredItem === 'dashboard' && (
                    <div className="absolute left-20 bg-gray-900 text-white px-2 py-1 rounded text-sm whitespace-nowrap z-50 shadow-lg">
                      Dashboard
                    </div>
                  )}
                </Link>
              )}
            </div>

            {/* Main Boards Section */}
            <div className="space-y-2 mb-6">
              {filteredNavItems.length > 0 ? (
                filteredNavItems.map((item) => {
                  const mainBoardId = String(item.main_board_id);
                  const isExpanded = searchQuery.trim() ? true : activeMainBoard === mainBoardId;

                  return (
                    <div key={mainBoardId} className="space-y-1">
                      {/* Main Board Header */}
                      <div
                        className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200 group ${isExpanded
                          ? 'bg-blue-700/60 shadow-lg border border-blue-500/30'
                          : 'hover:bg-blue-700/30'
                          }`}
                        onClick={() => toggleMainBoard(mainBoardId)}
                        onMouseEnter={() => setHoveredItem(item.main_board_id)}
                        onMouseLeave={() => setHoveredItem(null)}
                      >
                        <div className="flex items-center min-w-0 flex-1 group">
                          {!(item.boards && Object.keys(item.boards).length > 0 && isExpanded) && (
                            <ChartColumnDecreasing className="w-4 h-4 mr-2 text-gray-700 flex-shrink-0 group-hover:hidden" />
                          )}

                          {item.boards && Object.keys(item.boards).length > 0 && (
                            <div
                              className={`flex-shrink-0 ${isExpanded
                                ? "block"
                                : "hidden group-hover:block"
                                }`}
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 mr-2 text-gray-700 group-hover:text-black transition-colors" />
                              ) : (
                                <ChevronRight className="w-4 h-4 mr-2 text-gray-700 group-hover:text-black transition-colors" />
                              )}
                            </div>
                          )}

                          {(isSidebarOpen || isMobile) && (
                            <span className="font-medium text-sm group-hover:text-black truncate">
                              {searchQuery && item.name.toLowerCase().includes(searchQuery.toLowerCase()) ? (
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: item.name.replace(
                                      new RegExp(`(${searchQuery})`, 'gi'),
                                      '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
                                    )
                                  }}
                                />
                              ) : (
                                item.name
                              )}
                            </span>
                          )}
                        </div>

                        {!isSidebarOpen && !isMobile && hoveredItem === item.main_board_id && (
                          <div className="absolute left-full ml-2 bg-gray-900 text-white px-2 py-1 rounded text-sm whitespace-nowrap z-50 shadow-lg">
                            {item.name}
                          </div>
                        )}

                        {(isSidebarOpen || isMobile) && !searchQuery.trim() && (
                          <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <Plus
                              className="p-1.5 hover:bg-blue-600 rounded-md transition-colors duration-200"
                              onClick={(e) => handlePlusClick(e, mainBoardId)}
                            />
                            {deletingBoards[mainBoardId] ? (
                              <div className="p-1.5">
                                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              </div>
                            ) : (
                              <button
                                onClick={(e) => handleDeleteMainBoard(e, mainBoardId, item.name)}
                                className="p-1.5 hover:bg-red-600 rounded-md transition-colors duration-200"
                                title="Delete Main Board"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Boards Dropdown */}
                      {isExpanded && (isSidebarOpen || isMobile) && (
                        <div className="ml-7 space-y-1 pb-2">
                          {loadingMainBoard === mainBoardId ? (
                            <div className="flex justify-center py-4">
                              <div className="w-5 h-5 border-2 border-blue-300 border-t-transparent rounded-full animate-spin" />
                            </div>
                          ) : (
                            Object.keys(item.boards)
                              .filter((boardId) => item.boards[boardId].is_active)
                              .map((boardId) => {
                                const board = item.boards[boardId];
                                const boardMatches = searchQuery &&
                                  board.name.toLowerCase().includes(searchQuery.toLowerCase());

                                return (
                                  <div
                                    key={boardId}
                                    className={`flex items-center justify-between p-2.5 rounded-md cursor-pointer transition-all duration-200 group ${activeBoardId === boardId
                                      ? 'bg-blue-600/50 shadow-md border border-blue-400/30'
                                      : 'hover:bg-blue-700/25'
                                      }`}
                                    onClick={() => handleBoardClick(boardId)}
                                  >
                                    <Link
                                      href={{
                                        pathname: '/Container',
                                        query: {
                                          main_board_id: item.main_board_id,
                                          board_id: boardId,
                                        },
                                      }}
                                      onClick={closeMobileMenu}
                                      className="flex-1 text-black text-sm font-medium group-hover:text-black-100 truncate"
                                    >
                                      {boardMatches ? (
                                        <span
                                          dangerouslySetInnerHTML={{
                                            __html: board.name.replace(
                                              new RegExp(`(${searchQuery})`, 'gi'),
                                              '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
                                            )
                                          }}
                                        />
                                      ) : (
                                        board.name
                                      )}
                                    </Link>

                                    {!searchQuery.trim() && (
                                      <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditClick(boardId, item.main_board_id);
                                          }}
                                          className="p-1 hover:bg-blue-600 rounded transition-colors duration-200"
                                          title="Edit Board"
                                        >
                                          <Edit2 className="w-3 h-3" />
                                        </button>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(boardId, item.main_board_id, board.name);
                                          }}
                                          className="p-1 hover:bg-red-600 rounded transition-colors duration-200"
                                          title="Delete Board"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : searchQuery.trim() && filteredNavItems.length === 0 && filteredAdminItems.length === 0 ? (
                null
              ) : null}
            </div>

            {/* Admin Navigation Items */}
            {userRole?.toLowerCase() === "admin" && (
              <div className="space-y-1">
                {(searchQuery.trim() ? filteredAdminItems : adminNavigationItems).map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className={`flex items-center p-3 rounded-lg cursor-pointer transition-all duration-200 group ${pathname.startsWith(item.href)
                      ? 'bg-blue-700 text-white shadow-md'
                      : 'hover:bg-blue-700/40 hover:shadow-md'
                      }`}
                    onMouseEnter={() => setHoveredItem(item.id)}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    {item.id === 'users' && <User className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" />}
                    {item.id === 'roles' && <NotebookText className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" />}
                    {(item.id === 'board-assignment' || item.id === 'user-assignment') && <NotebookText className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" />}

                    {(isSidebarOpen || isMobile) && (
                      <span className="ml-3 font-medium text-sm">
                        {searchQuery && item.label.toLowerCase().includes(searchQuery.toLowerCase()) ? (
                          <span
                            dangerouslySetInnerHTML={{
                              __html: item.label.replace(
                                new RegExp(`(${searchQuery})`, 'gi'),
                                '<mark class="bg-yellow-200 px-1 rounded">$1</mark>'
                              )
                            }}
                          />
                        ) : (
                          item.label
                        )}
                      </span>
                    )}
                    {!isSidebarOpen && !isMobile && hoveredItem === item.id && (
                      <div className="absolute left-20 bg-gray-900 text-white px-2 py-1 rounded text-sm whitespace-nowrap z-50 shadow-lg">
                        {item.label}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Section - User Profile & Dropdown */}
        <div className="border-t border-gray-200 p-4 relative" ref={dropdownRef}>
          {(isSidebarOpen || isMobile) ? (
            <div>
              <button
                onClick={toggleDropdown}
                className="w-full flex items-center space-x-3 p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-left"
              >
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                  {userData.userName ? (
                    userData.userName.charAt(0).toUpperCase()
                  ) : (
                    <User className='w-4 h-4' />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {userData.userName || "N/A"}
                  </p>
                  <p className="text-xs text-blue-600 truncate">
                    {userData.email || "N/A"}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  {isDropdownOpen ? (
                    <ChevronLeft className="w-4 h-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                  )}
                </div>
              </button>

              {isDropdownOpen && (
                <div className="absolute left-full bottom-0 ml-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                  <div className="p-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                        {userData.userName ? (
                          userData.userName.charAt(0).toUpperCase()
                        ) : (
                          <User className='w-4 h-4' />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {userData.userName || "N/A"}
                        </p>
                        <p className="text-xs text-blue-600 truncate">
                          {userData.email || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <button
                      className="w-full flex items-center space-x-3 p-3 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </button>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-3 p-3 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div>
              <button
                onClick={toggleDropdown}
                className="w-full flex justify-center p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                title="User menu"
              >
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                  {userData.userName ? (
                    userData.userName.charAt(0).toUpperCase()
                  ) : (
                    <User className='w-4 h-4' />
                  )}
                </div>
              </button>

              {isDropdownOpen && (
                <div className="absolute left-full bottom-0 ml-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden">
                  <div className="p-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                        {userData.userName ? (
                          userData.userName.charAt(0).toUpperCase()
                        ) : (
                          <User className='w-4 h-4' />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {userData.userName || "N/A"}
                        </p>
                        <p className="text-xs text-blue-600 truncate">
                          {userData.email || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <button
                      className="w-full flex items-center space-x-3 p-3 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </button>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-3 p-3 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Logo Edit Modal */}
        {isLogoModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
              <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
                <h2 className="text-xl font-bold text-gray-900">Edit Logo</h2>
                <button
                  onClick={handleLogoCancel}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all duration-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Upload New Logo
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-200 bg-gray-50">
                    <input
                      type="file"
                      id="logo-upload"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="logo-upload"
                      className="cursor-pointer flex flex-col items-center"
                    >
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                        <Upload className="w-6 h-6 text-blue-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-700 mb-1">
                        {selectedFile ? selectedFile.name : 'Click to upload or drag and drop'}
                      </span>
                      <span className="text-xs text-gray-500">
                        PNG, JPG, GIF up to 10MB
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Description (Optional)
                  </label>
                  <textarea
                    value={logoDescription}
                    onChange={(e) => setLogoDescription(e.target.value)}
                    placeholder="Enter a description for the logo..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 resize-none"
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
                <button
                  onClick={handleLogoCancel}
                  disabled={isUploading}
                  className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogoSubmit}
                  disabled={isUploading || !selectedFile}
                  className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all duration-200"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Uploading...
                    </>
                  ) : (
                    'Submit'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Board Creation Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-96 mx-4">
              <h2 className="text-2xl font-bold mb-6 text-gray-900">Create Main Board</h2>
              <input
                style={{ color: "black" }}
                type="text"
                value={mainBoardName}
                onChange={(e) => setMainBoardName(e.target.value)}
                placeholder="Enter Main Board Name"
                className="w-full p-3 border border-gray-300 rounded-lg mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-black py-2.5 px-6 rounded-lg font-medium transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className={`${isLoading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
                    } text-white py-2.5 px-6 rounded-lg font-medium transition-all duration-200`}
                  disabled={isLoading}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Board Modal */}
        {showModal && selectedBoard && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center"
            onClick={closeModal}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full p-2 transition-all duration-200"
                onClick={closeModal}
              >
                <X className="w-5 h-5" />
              </button>
              <Popup
                mainBoardId={selectedBoard.mainBoardId}
                boardId={selectedBoard.boardId || null}
                boardName={selectedBoard.boardName || ''}
                onSubmit={handleCreateBoard}
                closeModal={closeModal}
                refreshNavItems={forceRefresh}
              />
            </div>
          </div>
        )}

        {/* Add Collection Dialog */}
        {showAddDialog && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center"
            onClick={closeAddDialog}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl p-6 w-80 max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Add New Collection</h3>
                <button
                  onClick={closeAddDialog}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="mb-6">
                <input
                  type="text"
                  placeholder="Collection name"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  autoFocus
                />
                {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={closeAddDialog}
                  className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded-lg text-gray-800 font-medium transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={createCollection}
                  disabled={isLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Resize handle - Only on Desktop */}
        {!isMobile && (
          <div
            className="absolute top-0 right-0 w-1 h-full cursor-ew-resize bg-blue-600/20 opacity-0 hover:opacity-100 transition-opacity duration-200"
            onMouseDown={startResizing}
          />
        )}
      </div>
    </>
  );
};

export default Sidebar;

function setActiveTab(arg0: string) {
  throw new Error('Function not implemented.');
}