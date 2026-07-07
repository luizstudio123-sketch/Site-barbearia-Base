import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Scissors, 
  MapPin, 
  House, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Check, 
  X, 
  Trash2, 
  Pencil,
  Search, 
  Plus, 
  Shield, 
  Sliders, 
  AlertCircle,
  Sparkles,
  Share2,
  Copy,
  TrendingUp,
  Users,
  Coins,
  LogOut,
  Crown,
  Notebook,
  Grid,
  List,
  Save,
  Award,
  Zap,
  Flame,
  UserCheck,
  Menu,
  Settings,
  DollarSign,
  ChevronRight,
  Link as LinkIcon
} from "lucide-react";
import { Service, Barber, Client, Booking } from "../types";
import { saveBookingToFirestore, saveClientToFirestore, saveServiceToFirestore, deleteServiceFromFirestore } from "../lib/firebase";
import { VisaoGeralTab } from "./dashboard/VisaoGeralTab";
import { FinanceiroTab } from "./dashboard/FinanceiroTab";

interface BarberDashboardProps {
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  barbers: Barber[];
  services: Service[];
  setServices: React.Dispatch<React.SetStateAction<Service[]>>;
  onBackToClient: () => void;
  onLogout: () => void;
}

// Fixed operational hours in 30-minute intervals for the visual grid
const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
  "18:00", "18:30", "19:00", "19:30"
];

// Quick tags for quick style notes
const STYLE_QUICK_TAGS = [
  "Degradê Navalhado",
  "Degradê Médio (Mid Fade)",
  "Social Clássico",
  "Mullet Moderno",
  "Platinado / Nevou",
  "Tesoura no Topo",
  "Barba Desenhada",
  "Toalha Quente",
  "Pomada Efeito Matte",
  "Óleo para Barba"
];

export default function BarberDashboard({
  bookings,
  setBookings,
  clients,
  setClients,
  barbers,
  services,
  setServices,
  onBackToClient,
  onLogout
}: BarberDashboardProps) {
  // Local state for filters
  const [selectedBarber, setSelectedBarber] = useState<string>("todos");
  const [selectedStatus, setSelectedStatus] = useState<string>("todos");
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [searchQuery, setSearchQuery] = useState<string>("");

  // View modes: "grade" (Visual Grid Timeline) vs "lista" (Classic Chronological list)
  const [viewMode, setViewMode] = useState<"grade" | "lista">("grade");

  // Active dashboard view tab
  const [activeSubTab, setActiveSubTab] = useState<"visao-geral" | "agenda" | "walkin" | "equipe" | "clientes" | "servicos" | "financeiro">("visao-geral");

  // Client Details & Style Dossier Modal
  const [selectedClientForModal, setSelectedClientForModal] = useState<Client | null>(null);
  const [clientNotes, setClientNotes] = useState<string>("");

  // Form states for manual Walk-in booking
  const [walkInName, setWalkInName] = useState("");
  const [walkInPhone, setWalkInPhone] = useState("");
  const [walkInService, setWalkInService] = useState(services[0]?.id || "");
  const [walkInBarber, setWalkInBarber] = useState(barbers[0]?.id || "");
  const [walkInTime, setWalkInTime] = useState("10:00");
  const [walkInDate, setWalkInDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [walkInSuccess, setWalkInSuccess] = useState(false);
  const [walkInError, setWalkInError] = useState("");

  // New Client Search Query
  const [clientSearch, setClientSearch] = useState("");

  // New Service states
  const [newServiceName, setNewServiceName] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("");
  const [newServiceDuration, setNewServiceDuration] = useState("30");
  const [serviceSuccess, setServiceSuccess] = useState(false);
  const [serviceError, setServiceError] = useState("");
  const [editingService, setEditingService] = useState<Service | null>(null);

  // Copied share feedback
  const [shareCopied, setShareCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Barbers availability mock toggle state
  const [barberStatus, setBarberStatus] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    barbers.forEach((b) => {
      initial[b.id] = b.ativo;
    });
    return initial;
  });

  // Toggle barber availability
  const handleToggleBarber = (barberId: string) => {
    setBarberStatus((prev) => ({
      ...prev,
      [barberId]: !prev[barberId]
    }));
  };

  // Status handlers
  const handleUpdateStatus = (bookingId: string, newStatus: Booking["status"]) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const updatedBooking: Booking = { ...booking, status: newStatus };
    
    // Optimistically update locally
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? updatedBooking : b)));
    saveBookingToFirestore(updatedBooking);

    // If moving to completed, we can increment client visits
    if (newStatus === "concluido" && booking.status !== "concluido") {
      const client = clients.find((c) => c.id === booking.id_cliente);
      if (client) {
        const updatedClient: Client = {
          ...client,
          quantidade_visitas: client.quantidade_visitas + 1,
          ultima_visita: new Date().toISOString().split("T")[0]
        };
        setClients((prev) => prev.map((c) => (c.id === client.id ? updatedClient : c)));
        saveClientToFirestore(updatedClient);
      }
    }
  };

  // Open Style Dossier Modal
  const handleOpenStyleDossier = (client: Client) => {
    setSelectedClientForModal(client);
    setClientNotes(client.observacoes || "");
  };

  // Save Style Dossier observations
  const handleSaveStyleDossier = () => {
    if (!selectedClientForModal) return;

    const updatedClient: Client = {
      ...selectedClientForModal,
      observacoes: clientNotes
    };

    // Update in memory state
    setClients((prev) => prev.map((c) => (c.id === selectedClientForModal.id ? updatedClient : c)));
    
    // Save to Firestore
    saveClientToFirestore(updatedClient);
    
    // Close modal
    setSelectedClientForModal(null);
  };

  // Quick fill style notes
  const handleAddQuickTag = (tag: string) => {
    setClientNotes((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return tag;
      if (trimmed.includes(tag)) return prev;
      return `${prev}, ${tag}`;
    });
  };

  // Walk-in client submission
  const handleCreateWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim()) {
      setWalkInError("Por favor, preencha o nome do cliente.");
      return;
    }

    // Find or create Client
    const normalizedPhone = walkInPhone.replace(/\D/g, "");
    let client = clients.find(
      (c) => c.nome.toLowerCase() === walkInName.trim().toLowerCase() || (normalizedPhone && c.telefone.replace(/\D/g, "") === normalizedPhone)
    );

    let clientId = client?.id;

    if (!client) {
      clientId = "cli_walkin_" + Date.now();
      const newClient: Client = {
        id: clientId,
        nome: walkInName.trim(),
        telefone: walkInPhone.trim() || "(41) 99999-9999",
        email: `${walkInName.trim().toLowerCase().replace(/\s+/g, "")}@walkin.com`,
        quantidade_visitas: 1,
        ultima_visita: walkInDate,
        criado_em: new Date().toISOString()
      };
      setClients((prev) => [...prev, newClient]);
      saveClientToFirestore(newClient);
    }

    // Create Booking
    const newBooking: Booking = {
      id: "appt_walkin_" + Date.now(),
      id_cliente: clientId!,
      id_servico: walkInService,
      id_barbeiro: walkInBarber,
      data: walkInDate,
      horario: walkInTime,
      status: "agendado",
      criado_em: new Date().toISOString()
    };

    setBookings((prev) => [...prev, newBooking]);
    saveBookingToFirestore(newBooking);
    setWalkInSuccess(true);
    setWalkInError("");
    
    // Reset form fields
    setWalkInName("");
    setWalkInPhone("");
    setTimeout(() => {
      setWalkInSuccess(false);
      setActiveSubTab("agenda");
    }, 1800);
  };

  // Helper to resolve client info
  const getClientInfo = (clientId: string): Client => {
    const client = clients.find((c) => c.id === clientId);
    if (client) return client;
    // Fallback if missing
    return {
      id: clientId,
      nome: "Cliente Avulso",
      telefone: "(Sem número)",
      email: "",
      quantidade_visitas: 1,
      ultima_visita: null,
      criado_em: new Date().toISOString()
    };
  };

  // Filter logic
  const filteredBookings = bookings.filter((b) => {
    // Date filter
    if (selectedDate && b.data !== selectedDate) return false;

    // Barber filter
    if (selectedBarber !== "todos" && b.id_barbeiro !== selectedBarber) return false;

    // Status filter
    if (selectedStatus !== "todos" && b.status !== selectedStatus) return false;

    // Search query (client name or phone)
    if (searchQuery) {
      const client = getClientInfo(b.id_cliente);
      const nameMatch = client.nome.toLowerCase().includes(searchQuery);
      const phoneMatch = client.telefone.includes(searchQuery);
      if (!nameMatch && !phoneMatch) return false;
    }

    return true;
  });

  // Sort filtered bookings by time chronologically
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    return a.horario.localeCompare(b.horario);
  });

  // Helper to navigate to Walkin with prefilled details
  const handlePrefillWalkInSlot = (barberId: string, timeSlot: string) => {
    setWalkInBarber(barberId);
    setWalkInTime(timeSlot);
    setWalkInDate(selectedDate);
    setActiveSubTab("walkin");
  };

  // TODAY'S BOOKINGS & STATS
  const todayStr = new Date().toISOString().split("T")[0];
  const bookingsToday = bookings.filter((b) => b.data === todayStr);
  const completedToday = bookingsToday.filter((b) => b.status === "concluido");
  const pendingToday = bookingsToday.filter((b) => b.status === "agendado");
  const absentToday = bookingsToday.filter((b) => b.status === "nao_compareceu");

  const revenueToday = completedToday.reduce((sum, b) => {
    const svc = services.find((s) => s.id === b.id_servico);
    return sum + (svc?.preco || 0);
  }, 0);

  const projectedRevenueToday = pendingToday.reduce((sum, b) => {
    const svc = services.find((s) => s.id === b.id_servico);
    return sum + (svc?.preco || 0);
  }, 0);

  // THIS MONTH'S BOOKINGS & STATS
  const currentMonthPrefix = new Date().toISOString().substring(0, 7); // "YYYY-MM"
  const bookingsMonth = bookings.filter((b) => b.data.startsWith(currentMonthPrefix));
  const completedMonth = bookingsMonth.filter((b) => b.status === "concluido");
  const pendingMonth = bookingsMonth.filter((b) => b.status === "agendado");
  const absentMonth = bookingsMonth.filter((b) => b.status === "nao_compareceu");

  const revenueMonth = completedMonth.reduce((sum, b) => {
    const svc = services.find((s) => s.id === b.id_servico);
    return sum + (svc?.preco || 0);
  }, 0);

  // ADDITIONAL BARBER PERFORMANCE GAMIFICATION & ANALYTICS
  // Calculate rankings of barbers for leaderboard based on completed bookings of selected month
  const barberMetrics = barbers.map((barber) => {
    const barberCompletedBookings = bookings.filter(
      (b) => b.id_barbeiro === barber.id && b.status === "concluido"
    );
    
    const totalEarnings = barberCompletedBookings.reduce((sum, b) => {
      const svc = services.find((s) => s.id === b.id_servico);
      return sum + (svc?.preco || 0);
    }, 0);

    const ticketMedio = barberCompletedBookings.length > 0 ? totalEarnings / barberCompletedBookings.length : 0;

    return {
      id: barber.id,
      nome: barber.nome,
      foto: barber.foto,
      cutsCount: barberCompletedBookings.length,
      earnings: totalEarnings,
      ticketMedio: ticketMedio
    };
  }).sort((a, b) => b.earnings - a.earnings); // Sort by highest revenue generated

  // Calculate Show Rate (taxa de comparecimento)
  const totalEvaluatedToday = completedToday.length + absentToday.length;
  const showRateToday = totalEvaluatedToday > 0 ? (completedToday.length / totalEvaluatedToday) * 100 : 100;

  // Calculate average general ticket
  const ticketMedioHoje = completedToday.length > 0 ? revenueToday / completedToday.length : 0;

  // Occupancy rate calculation for today
  // (slots filled / total available slots). Total available = active barbers * TIME_SLOTS.length
  const activeBarbersCount = barbers.filter(b => barberStatus[b.id] !== false).length || 1;
  const totalSlotsToday = activeBarbersCount * TIME_SLOTS.length;
  const occupiedSlotsToday = bookingsToday.filter(b => b.status === "agendado" || b.status === "concluido").length;
  const occupancyRateToday = Math.min(100, Math.round((occupiedSlotsToday / totalSlotsToday) * 100));

  const handleCopyShareLink = () => {
    const link = window.location.href;
    navigator.clipboard.writeText(link).then(() => {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    }).catch((err) => {
      console.error("Erro ao copiar link:", err);
    });
  };

  // Helper for quick date button
  const setQuickDate = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    setSelectedDate(d.toISOString().split("T")[0]);
  };

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 flex flex-col md:flex-row font-sans">
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="hidden md:flex flex-col justify-between w-64 bg-[#0a0a0d] border-r border-zinc-900/80 p-6 shrink-0 select-none">
        <div className="space-y-8">
          {/* Logo & Brand */}
          <div className="flex flex-col items-center text-center gap-2.5 pb-2 border-b border-zinc-900/40">
            <img 
              src="https://i.imgur.com/cHZIW7y.png" 
              alt="Barbearia Club" 
              className="w-14 h-14 rounded-full object-cover border border-[#d4af37]/30 shadow-[0_0_15px_rgba(212,175,55,0.25)]"
            />
            <div>
              <h1 className="font-heading font-black text-sm text-white tracking-[2px] uppercase leading-none">
                Barbearia Club
              </h1>
              <span className="text-[8px] text-[#d4af37] font-bold uppercase tracking-[2px] leading-none block mt-1.5">
                Painel Administrativo
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {[
              { id: "visao-geral", label: "Dashboard", icon: Grid },
              { id: "agenda", label: "Agenda", icon: Calendar },
              { id: "clientes", label: "Clientes", icon: Users },
              { id: "servicos", label: "Serviços", icon: Scissors },
              { id: "financeiro", label: "Financeiro", icon: DollarSign },
              { id: "equipe", label: "Configurações", icon: Sliders },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeSubTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSubTab(item.id as any)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-heading text-xs uppercase tracking-wider font-bold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? "text-[#d4af37] bg-[#d4af37]/[0.04] shadow-[inset_0_0_12px_rgba(212,175,55,0.02)]"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? "text-[#d4af37]" : "text-zinc-500"}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37] shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom Actions */}
        <div className="space-y-1.5 pt-4 border-t border-zinc-900/50">
          <button
            onClick={onBackToClient}
            className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:text-white rounded-xl text-xs uppercase tracking-wider font-bold transition-all cursor-pointer hover:bg-zinc-900/30"
          >
            <House className="w-4 h-4 text-zinc-500" />
            <span>Ver Site Público</span>
          </button>
          
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400/80 hover:text-red-400 rounded-xl text-xs uppercase tracking-wider font-bold transition-all cursor-pointer hover:bg-red-950/10"
          >
            <LogOut className="w-4 h-4 text-red-500/50" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER */}
      <header className="md:hidden flex items-center justify-between bg-[#0a0a0d] border-b border-zinc-900/80 px-4 py-3.5 z-30 sticky top-0">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 bg-zinc-950/80 border border-zinc-900 rounded-lg text-zinc-400 hover:text-white transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-2">
          <Scissors className="w-4 h-4 text-[#d4af37] transform -rotate-45" />
          <span className="font-heading font-black text-sm uppercase tracking-wider text-white">BarberFlow</span>
        </div>

        <div className="w-8 h-8 rounded-full border border-[#d4af37]/30 overflow-hidden shadow-[0_0_10px_rgba(212,175,55,0.15)]">
          <img 
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&q=80" 
            alt="Avatar" 
            className="w-full h-full object-cover"
          />
        </div>
      </header>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 md:hidden"
            />
            
            {/* Drawer Body */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="fixed top-0 bottom-0 left-0 w-64 bg-[#0a0a0d] border-r border-zinc-900 p-5 flex flex-col justify-between z-50 md:hidden"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-900/50 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Scissors className="w-4 h-4 text-[#d4af37] transform -rotate-45" />
                    <span className="font-heading font-black text-sm uppercase tracking-wider text-white">BarberFlow</span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 bg-zinc-950 border border-zinc-900 rounded text-zinc-500 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Mobile nav items */}
                <nav className="space-y-1">
                  {[
                    { id: "visao-geral", label: "Dashboard", icon: Grid },
                    { id: "agenda", label: "Agenda", icon: Calendar },
                    { id: "clientes", label: "Clientes", icon: Users },
                    { id: "servicos", label: "Serviços", icon: Scissors },
                    { id: "financeiro", label: "Financeiro", icon: DollarSign },
                    { id: "equipe", label: "Configurações", icon: Sliders },
                  ].map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSubTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveSubTab(item.id as any);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl font-heading text-xs uppercase tracking-wider font-bold transition-all cursor-pointer ${
                          isActive
                            ? "text-[#d4af37] bg-[#d4af37]/5"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${isActive ? "text-[#d4af37]" : "text-zinc-500"}`} />
                          <span>{item.label}</span>
                        </div>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Mobile sidebar bottom actions */}
              <div className="space-y-1 pt-4 border-t border-zinc-900/50">
                <button
                  onClick={onBackToClient}
                  className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:text-white rounded-xl text-xs uppercase tracking-wider font-bold transition-all cursor-pointer"
                >
                  <House className="w-4 h-4 text-zinc-500" />
                  <span>Ver Site Público</span>
                </button>
                
                <button
                  onClick={onLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-400/80 hover:text-red-400 rounded-xl text-xs uppercase tracking-wider font-bold transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-red-500/50" />
                  <span>Sair</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 bg-[#050507] p-4 sm:p-8 overflow-y-auto max-w-full">
        <AnimatePresence mode="wait">
          
          {/* SUB-TAB 0: VISAO GERAL (REFERENCED VISUAL DASHBOARD) */}
          {activeSubTab === "visao-geral" && (
            <VisaoGeralTab
              bookingsToday={bookingsToday}
              pendingToday={pendingToday}
              revenueToday={revenueToday}
              projectedRevenueToday={projectedRevenueToday}
              clients={clients}
              services={services}
              barbers={barbers}
              shareCopied={shareCopied}
              handleCopyShareLink={handleCopyShareLink}
              setActiveSubTab={setActiveSubTab}
              getClientInfo={getClientInfo}
              bookings={bookings}
            />
          )}

          {/* SUB-TAB: FINANCEIRO & LEADERBOARD */}
          {activeSubTab === "financeiro" && (
            <FinanceiroTab
              bookingsToday={bookingsToday}
              pendingToday={pendingToday}
              revenueToday={revenueToday}
              projectedRevenueToday={projectedRevenueToday}
              bookingsMonth={bookingsMonth}
              pendingMonth={pendingMonth}
              revenueMonth={revenueMonth}
              ticketMedioHoje={ticketMedioHoje}
              showRateToday={showRateToday}
              occupancyRateToday={occupancyRateToday}
              barberMetrics={barberMetrics}
              selectedDate={selectedDate}
            />
          )}
      {/* SUB-TABS VIEWS */}
        
        {/* SUB-TAB 1: AGENDA DE SERVICOS */}
        {activeSubTab === "agenda" && (
          <motion.div
            key="agenda"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* SEARCH, FILTERS & VIEW MODE CONTROLLER PANEL */}
            <div className="bg-[#0b0c10] border border-zinc-900 rounded-2xl p-5 shadow-md space-y-4">
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 border-b border-zinc-900/50 pb-4">
                {/* Date Quick Controls */}
                <div className="flex flex-wrap items-center gap-1.5 text-left">
                  <span className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest mr-2 font-bold block sm:inline">Data Rápida:</span>
                  <button 
                    onClick={() => setQuickDate(-1)}
                    className="px-3 py-1.5 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] uppercase tracking-wider font-bold text-zinc-300 transition-colors cursor-pointer"
                  >
                    Ontem
                  </button>
                  <button 
                    onClick={() => setQuickDate(0)}
                    className="px-3 py-1.5 bg-[#d4af37]/10 hover:bg-[#d4af37]/15 border border-[#d4af37]/30 rounded-lg text-[10px] uppercase tracking-wider font-bold text-[#d4af37] transition-colors cursor-pointer"
                  >
                    Hoje
                  </button>
                  <button 
                    onClick={() => setQuickDate(1)}
                    className="px-3 py-1.5 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] uppercase tracking-wider font-bold text-zinc-300 transition-colors cursor-pointer"
                  >
                    Amanhã
                  </button>
                </div>

                {/* View Mode Switcher Toggle */}
                <div className="flex items-center bg-zinc-950 p-1 rounded-xl border border-zinc-900">
                  <button
                    onClick={() => setViewMode("grade")}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-heading font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      viewMode === "grade"
                        ? "bg-[#d4af37] text-zinc-950 font-black shadow-md"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Grid className="w-3.5 h-3.5" />
                    Agenda em Grade (Visual)
                  </button>
                  <button
                    onClick={() => setViewMode("lista")}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-heading font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      viewMode === "lista"
                        ? "bg-[#d4af37] text-zinc-950 font-black shadow-md"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    Lista Clássica
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                {/* Search query */}
                <div className="space-y-1.5 text-left">
                  <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Buscar Cliente</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                      <Search className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="Nome ou telefone..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value.toLowerCase())}
                      className="w-full pl-10 pr-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm placeholder-zinc-600 focus:outline-none text-white transition-colors"
                    />
                  </div>
                </div>

                {/* Date Input Filter */}
                <div className="space-y-1.5 text-left">
                  <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Data Específica</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm focus:outline-none text-white transition-colors"
                  />
                </div>

                {/* Barber Filter */}
                <div className="space-y-1.5 text-left">
                  <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Profissional</label>
                  <select
                    value={selectedBarber}
                    onChange={(e) => setSelectedBarber(e.target.value)}
                    className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm focus:outline-none text-white transition-colors"
                  >
                    <option value="todos">Todos os Barbeiros</option>
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>{b.nome}</option>
                    ))}
                  </select>
                </div>

                {/* Status Filter */}
                <div className="space-y-1.5 text-left">
                  <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Status</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm focus:outline-none text-white transition-colors"
                  >
                    <option value="todos">Todos os Status</option>
                    <option value="agendado">Agendados</option>
                    <option value="concluido">Concluídos</option>
                    <option value="nao_compareceu">Não Compareceram</option>
                    <option value="cancelado">Cancelados</option>
                  </select>
                </div>
              </div>
            </div>

            {/* AGENDA VIEW TYPE CONDITIONAL */}
            {viewMode === "grade" ? (
              /* PREMIUM VISUAL TIMETABLE GRID VIEW (Barbers' Favorite Layout) */
              <div className="bg-[#0b0c10] border border-zinc-900 rounded-2xl shadow-2xl overflow-hidden text-left">
                <div className="px-5 py-4 border-b border-zinc-900 bg-zinc-950/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="space-y-0.5">
                    <h3 className="font-heading font-extrabold text-sm text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Grid className="w-4 h-4 text-[#d4af37]" /> Visual de Grade da Barbearia
                    </h3>
                    <p className="text-zinc-500 text-[11px]">Gerenciamento horizontal de tempo. Toque em qualquer quadrante vazio para preencher.</p>
                  </div>
                  <span className="bg-[#d4af37]/10 text-[#d4af37] text-xs font-mono font-bold px-2.5 py-1 rounded border border-[#d4af37]/20">
                    📅 {selectedDate ? selectedDate.split("-").reverse().join("/") : "Hoje"}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-900 bg-zinc-950/80">
                        {/* Time slot header */}
                        <th className="p-4 text-center font-heading text-[10px] uppercase tracking-wider text-zinc-500 font-bold border-r border-zinc-900 w-24">
                          Horário
                        </th>
                        {/* Barber columns */}
                        {barbers.map((barber) => {
                          const isBarberActive = barberStatus[barber.id] !== false;
                          return (
                            <th 
                              key={barber.id} 
                              className={`p-4 border-r border-zinc-900 text-center last:border-r-0 ${
                                !isBarberActive ? "opacity-30" : ""
                              }`}
                            >
                              <div className="flex items-center justify-center gap-2.5">
                                <img 
                                  src={barber.foto} 
                                  alt={barber.nome} 
                                  referrerPolicy="no-referrer"
                                  className="w-8 h-8 rounded-full object-cover border border-zinc-800"
                                />
                                <div className="text-left leading-tight">
                                  <span className="font-heading text-xs text-white font-extrabold uppercase block">{barber.nome.split(" ")[0]}</span>
                                  <span className="text-[8px] font-mono tracking-widest uppercase block text-zinc-500">
                                    {isBarberActive ? "🟢 Ativo" : "🔴 Fora"}
                                  </span>
                                </div>
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-900 bg-zinc-950/10">
                      {TIME_SLOTS.map((timeSlot) => {
                        return (
                          <tr key={timeSlot} className="hover:bg-zinc-900/10 transition-colors">
                            {/* Time cell */}
                            <td className="p-3 text-center border-r border-zinc-900 bg-zinc-950/40 text-sm font-heading font-black text-zinc-400">
                              {timeSlot}
                            </td>
                            {/* Barber cells */}
                            {barbers.map((barber) => {
                              const isBarberActive = barberStatus[barber.id] !== false;

                              // Find booking for this barber at this specific hour and date
                              const matchingBooking = bookings.find(
                                (b) => b.id_barbeiro === barber.id && b.horario === timeSlot && b.data === selectedDate
                              );

                              return (
                                <td 
                                  key={barber.id} 
                                  className="p-1 border-r border-zinc-900 last:border-r-0 relative group"
                                  style={{ height: "72px" }}
                                >
                                  {!isBarberActive ? (
                                    /* Inactive Barber slot */
                                    <div className="absolute inset-1 rounded-lg bg-zinc-950/60 flex items-center justify-center select-none border border-zinc-900/30">
                                      <span className="text-[8px] text-zinc-600 font-heading uppercase tracking-widest">Sem escala</span>
                                    </div>
                                  ) : matchingBooking ? (
                                    /* Booked cell rendering */
                                    (() => {
                                      const client = getClientInfo(matchingBooking.id_cliente);
                                      const service = services.find((s) => s.id === matchingBooking.id_servico);
                                      
                                      let statusBorder = "border-zinc-800 bg-zinc-950 hover:border-zinc-700";
                                      let statusIndicator = "bg-zinc-600";
                                      let statusText = "text-zinc-400";
                                      
                                      if (matchingBooking.status === "agendado") {
                                        statusBorder = "border-[#d4af37]/30 bg-[#d4af37]/5 hover:border-[#d4af37]/60";
                                        statusIndicator = "bg-amber-400";
                                        statusText = "text-amber-400";
                                      } else if (matchingBooking.status === "concluido") {
                                        statusBorder = "border-emerald-500/20 bg-emerald-950/20 hover:border-emerald-500/40";
                                        statusIndicator = "bg-emerald-500";
                                        statusText = "text-emerald-400 line-through opacity-60";
                                      } else if (matchingBooking.status === "nao_compareceu") {
                                        statusBorder = "border-red-950 bg-red-950/10 hover:border-red-900/30";
                                        statusIndicator = "bg-red-500";
                                        statusText = "text-red-400 opacity-60";
                                      } else if (matchingBooking.status === "cancelado") {
                                        statusBorder = "border-zinc-900 bg-zinc-950/50 hover:border-zinc-800";
                                        statusIndicator = "bg-zinc-700";
                                        statusText = "text-zinc-600";
                                      }

                                      return (
                                        <div 
                                          className={`absolute inset-1 rounded-xl border p-2 flex flex-col justify-between transition-all duration-300 text-left select-none cursor-pointer ${statusBorder}`}
                                          onClick={() => handleOpenStyleDossier(client)}
                                          title="Clique para visualizar ficha técnica do cliente"
                                        >
                                          <div className="flex items-center justify-between gap-1">
                                            <span className={`font-heading font-extrabold text-[11px] truncate uppercase flex-1 ${statusText}`}>
                                              {client.nome}
                                            </span>
                                            <span className={`w-1.5 h-1.5 rounded-full ${statusIndicator} shrink-0`} />
                                          </div>
                                          
                                          <div className="flex justify-between items-end gap-1">
                                            <span className="text-[8px] text-zinc-500 truncate max-w-[110px]">
                                              ✂️ {service?.nome || "Serviço"}
                                            </span>
                                            
                                            {/* Hover action bar */}
                                            {matchingBooking.status === "agendado" ? (
                                              <div className="absolute right-1 bottom-1 hidden group-hover:flex items-center gap-1 bg-zinc-950 border border-zinc-800 p-0.5 rounded-lg shadow-lg">
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleUpdateStatus(matchingBooking.id, "concluido");
                                                  }}
                                                  className="p-1 hover:bg-emerald-950 text-emerald-400 rounded transition-colors"
                                                  title="Concluir Atendimento"
                                                >
                                                  <Check className="w-3 h-3" />
                                                </button>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleUpdateStatus(matchingBooking.id, "nao_compareceu");
                                                  }}
                                                  className="p-1 hover:bg-zinc-900 text-zinc-400 rounded transition-colors"
                                                  title="Marcar Falta"
                                                >
                                                  <User className="w-3 h-3" />
                                                </button>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleUpdateStatus(matchingBooking.id, "cancelado");
                                                  }}
                                                  className="p-1 hover:bg-red-950 text-red-400 rounded transition-colors"
                                                  title="Cancelar"
                                                >
                                                  <X className="w-3 h-3" />
                                                </button>
                                              </div>
                                            ) : (
                                              <button
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleUpdateStatus(matchingBooking.id, "agendado");
                                                }}
                                                className="text-[8px] text-zinc-500 hover:text-zinc-300 underline uppercase tracking-wider font-bold hidden group-hover:block"
                                              >
                                                Reativar
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })()
                                  ) : (
                                    /* Empty slot rendering - Clickable to pre-fill Walk-in */
                                    <button
                                      onClick={() => handlePrefillWalkInSlot(barber.id, timeSlot)}
                                      className="absolute inset-1 rounded-xl border border-dashed border-zinc-900 hover:border-[#d4af37]/30 bg-transparent hover:bg-zinc-900/20 flex items-center justify-center transition-all duration-250 cursor-pointer group/btn w-[calc(100%-8px)]"
                                      title={`Reservar slot ${timeSlot} com ${barber.nome}`}
                                    >
                                      <Plus className="w-4 h-4 text-zinc-800 group-hover/btn:text-[#d4af37] transition-colors" />
                                    </button>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* CLASSIC LIST VIEW */
              <div className="bg-[#0b0c10] border border-zinc-900 rounded-2xl overflow-hidden shadow-xl text-left animate-fadeIn">
                <div className="px-5 py-4 border-b border-zinc-900 bg-zinc-950/40 flex justify-between items-center">
                  <h3 className="font-heading font-extrabold text-sm text-white uppercase tracking-wider flex items-center gap-1.5">
                    <List className="w-4 h-4 text-[#d4af37]" /> Listagem de Agendamentos ({sortedBookings.length})
                  </h3>
                  <span className="text-zinc-500 text-xs font-mono">
                    {selectedDate ? selectedDate.split("-").reverse().join("/") : "Todas as Datas"}
                  </span>
                </div>

                {sortedBookings.length === 0 ? (
                  <div className="p-12 text-center space-y-3">
                    <AlertCircle className="w-10 h-10 text-zinc-600 mx-auto" />
                    <div>
                      <h4 className="font-heading text-base font-bold text-white uppercase">Nenhum agendamento listado</h4>
                      <p className="text-zinc-500 text-xs font-light max-w-xs mx-auto mt-1">
                        Não encontramos reservas correspondentes aos filtros selecionados.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-900">
                    {sortedBookings.map((appt) => {
                      const client = getClientInfo(appt.id_cliente);
                      const service = services.find((s) => s.id === appt.id_servico);
                      const barber = barbers.find((b) => b.id === appt.id_barbeiro);

                      return (
                        <div 
                          key={appt.id} 
                          className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-zinc-900/10 transition-colors"
                        >
                          {/* Time & Client info */}
                          <div className="flex items-start gap-4">
                            <div className="w-16 h-16 bg-zinc-950 border border-zinc-900 rounded-xl flex flex-col items-center justify-center font-heading flex-shrink-0 text-center shadow-inner">
                              <span className="text-lg font-black text-[#d4af37] leading-none">{appt.horario}</span>
                              <span className="text-[9px] text-zinc-500 font-bold uppercase mt-1 tracking-wider">Hora</span>
                            </div>

                            <div className="space-y-1">
                              <h4 className="text-white font-heading font-extrabold text-sm sm:text-base uppercase flex items-center gap-2">
                                {client.nome}
                                {appt.id_cliente.includes("walkin") && (
                                  <span className="bg-amber-400/10 border border-amber-400/20 text-amber-400 text-[8px] uppercase font-bold px-1.5 py-0.5 rounded">Balcão</span>
                                )}
                              </h4>
                              
                              <p className="text-zinc-400 text-xs font-light flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5 text-zinc-600" />
                                <a href={`tel:${client.telefone.replace(/\D/g, "")}`} className="hover:text-[#d4af37] transition-colors">{client.telefone}</a>
                              </p>
                              
                              {/* Service and Barber badges */}
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <span className="bg-zinc-950 border border-zinc-900 text-zinc-400 text-[10px] px-2.5 py-1 rounded-md font-medium uppercase">
                                  ✂️ {service?.nome || "Serviço"} — R$ {service?.preco.toFixed(2).replace(".", ",")}
                                </span>
                                <span className="bg-zinc-950 border border-zinc-900 text-zinc-400 text-[10px] px-2.5 py-1 rounded-md font-medium uppercase">
                                  🧔 Barbeiro: {barber?.nome.split(" ")[0] || "Sem Pref."}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Status badge & Management controls */}
                          <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center gap-3 border-t sm:border-t-0 border-zinc-900/60 pt-3 sm:pt-0">
                            
                            {/* Status Badge */}
                            <div>
                              {appt.status === "agendado" && (
                                <span className="bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs font-bold font-heading uppercase tracking-wide px-3 py-1 rounded-full">
                                  Agendado
                                </span>
                              )}
                              {appt.status === "concluido" && (
                                <span className="bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 text-xs font-bold font-heading uppercase tracking-wide px-3 py-1 rounded-full">
                                  Concluído
                                </span>
                              )}
                              {appt.status === "nao_compareceu" && (
                                <span className="bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs font-bold font-heading uppercase tracking-wide px-3 py-1 rounded-full">
                                  Não Compareceu
                                </span>
                              )}
                              {appt.status === "cancelado" && (
                                <span className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold font-heading uppercase tracking-wide px-3 py-1 rounded-full">
                                  Cancelado
                                </span>
                              )}
                            </div>

                            {/* Quick Actions (only for pending schedule) */}
                            {appt.status === "agendado" && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleUpdateStatus(appt.id, "concluido")}
                                  className="p-2 bg-emerald-950 hover:bg-emerald-900 border border-emerald-800/40 hover:border-emerald-700/60 rounded-lg text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                                  title="Concluir Atendimento"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(appt.id, "nao_compareceu")}
                                  className="p-2 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg text-zinc-400 hover:text-zinc-300 transition-colors cursor-pointer"
                                  title="Marcar falta"
                                >
                                  <User className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleUpdateStatus(appt.id, "cancelado")}
                                  className="p-2 bg-red-950/40 hover:bg-red-950 border border-red-900/30 hover:border-red-900/60 rounded-lg text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                                  title="Cancelar"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            )}

                            {/* Actions if completed / missed to allow rolling back if mistake */}
                            {appt.status !== "agendado" && (
                              <button
                                onClick={() => handleUpdateStatus(appt.id, "agendado")}
                                className="text-zinc-500 hover:text-zinc-300 text-[10px] underline uppercase tracking-wider font-bold cursor-pointer"
                              >
                                Reativar Horário
                              </button>
                            )}

                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* SUB-TAB 2: REGISTRAR WALK-IN (MANUAL) */}
        {activeSubTab === "walkin" && (
          <motion.div
            key="walkin"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="max-w-2xl mx-auto"
          >
            <div className="bg-[#0b0c10] border border-zinc-900 rounded-2xl p-6 sm:p-8 shadow-xl text-left space-y-6">
              <div>
                <span className="bg-[#d4af37]/10 text-[#d4af37] text-[9px] font-heading font-bold uppercase tracking-[2px] px-2 py-0.5 rounded border border-[#d4af37]/20">Agendamento Expresso</span>
                <h3 className="font-heading font-extrabold text-lg text-white uppercase tracking-wider mt-2">
                  Agendar Cliente Balcão (Walk-in)
                </h3>
                <p className="text-zinc-400 text-xs font-light mt-1">
                  Use esse formulário para agendar clientes diretamente do balcão ou ligações de última hora.
                </p>
                <div className="w-12 h-0.5 bg-[#d4af37] mt-3 rounded" />
              </div>

              {walkInSuccess ? (
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded-xl p-6 text-center space-y-3"
                >
                  <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-400/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base font-heading uppercase">Cliente Agendado com Sucesso!</h4>
                    <p className="text-zinc-400 text-xs font-light mt-1">
                      Agendamento inserido na lista da equipe. Retornando para a agenda...
                    </p>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleCreateWalkIn} className="space-y-4">
                  
                  {walkInError && (
                    <div className="p-3 bg-red-950/40 border border-red-900/40 text-red-400 text-xs rounded-xl flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{walkInError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Client Name */}
                    <div className="space-y-1.5">
                      <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Nome do Cliente *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Pedro Henrique"
                        value={walkInName}
                        onChange={(e) => setWalkInName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm placeholder-zinc-700 focus:outline-none text-white transition-colors"
                      />
                    </div>

                    {/* Client Phone */}
                    <div className="space-y-1.5">
                      <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Telefone de Contato</label>
                      <input
                        type="tel"
                        placeholder="Ex: (41) 99999-9999"
                        value={walkInPhone}
                        onChange={(e) => setWalkInPhone(e.target.value)}
                        className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm placeholder-zinc-700 focus:outline-none text-white transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Service selection */}
                    <div className="space-y-1.5">
                      <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Serviço Desejado</label>
                      <select
                        value={walkInService}
                        onChange={(e) => setWalkInService(e.target.value)}
                        className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm focus:outline-none text-white transition-colors"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.nome} — R$ {s.preco.toFixed(2).replace(".", ",")}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Barber selection */}
                    <div className="space-y-1.5">
                      <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Barbeiro Responsável</label>
                      <select
                        value={walkInBarber}
                        onChange={(e) => setWalkInBarber(e.target.value)}
                        className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm focus:outline-none text-white transition-colors"
                      >
                        {barbers.map((b) => (
                          <option key={b.id} value={b.id}>{b.nome}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Date select */}
                    <div className="space-y-1.5">
                      <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Data do Atendimento</label>
                      <input
                        type="date"
                        value={walkInDate}
                        onChange={(e) => setWalkInDate(e.target.value)}
                        className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm focus:outline-none text-white transition-colors"
                      />
                    </div>

                    {/* Time select */}
                    <div className="space-y-1.5">
                      <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">Horário</label>
                      <select
                        value={walkInTime}
                        onChange={(e) => setWalkInTime(e.target.value)}
                        className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm focus:outline-none text-white transition-colors"
                      >
                        {TIME_SLOTS.map((time) => (
                          <option key={time} value={time}>{time}h</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-4 text-right">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 bg-[#d4af37] hover:bg-[#d4af37]/90 text-black font-heading font-extrabold text-xs tracking-wider uppercase px-6 py-3.5 rounded-xl transition-all shadow-md cursor-pointer border-none"
                    >
                      <Plus className="w-4 h-4" />
                      Inserir Agendamento
                    </button>
                  </div>

                </form>
              )}
            </div>
          </motion.div>
        )}

        {/* SUB-TAB 3: EQUIPE E STATUS */}
        {activeSubTab === "equipe" && (
          <motion.div
            key="equipe"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-left"
          >
            {barbers.map((b) => {
              const active = barberStatus[b.id] ?? true;
              const barberBookings = bookings.filter(
                (book) => book.id_barbeiro === b.id && book.data === selectedDate && book.status === "agendado"
              );

              return (
                <div 
                  key={b.id} 
                  className={`bg-[#0b0c10] border rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all duration-300 ${
                    active ? "border-zinc-900 hover:border-[#d4af37]/20" : "border-zinc-900/50 opacity-60"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <img 
                        src={b.foto} 
                        alt={b.nome} 
                        referrerPolicy="no-referrer"
                        className={`w-14 h-14 rounded-full object-cover border-2 transition-colors duration-300 ${
                          active ? "border-[#d4af37]" : "border-zinc-800"
                        }`}
                      />
                      <div>
                        <h4 className="font-heading font-extrabold text-base text-white uppercase">{b.nome}</h4>
                        <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest block">Barbeiro Sênior</span>
                      </div>
                    </div>

                    <div className="bg-zinc-950/60 rounded-xl p-3 border border-zinc-900/60 space-y-1">
                      <div className="flex justify-between text-xs font-light text-zinc-400">
                        <span>Horários hoje ({selectedDate.split("-").reverse().join("/")}):</span>
                        <strong className="text-white">{barberBookings.length} agendados</strong>
                      </div>
                      <div className="flex gap-1 pt-2 flex-wrap">
                        {barberBookings.length === 0 ? (
                          <span className="text-[10px] text-zinc-600 italic">Nenhum horário hoje</span>
                        ) : (
                          barberBookings.map((bk) => (
                            <span key={bk.id} className="bg-[#d4af37]/10 border border-[#d4af37]/20 text-[#d4af37] text-[9px] font-bold px-1.5 py-0.5 rounded">
                              {bk.horario}h
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-zinc-900 pt-4 mt-5">
                    <span className="text-xs font-light text-zinc-400">Disponibilidade hoje:</span>
                    <button
                      onClick={() => handleToggleBarber(b.id)}
                      className={`px-3 py-1.5 rounded-lg font-heading text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer ${
                        active 
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800/40 hover:bg-emerald-900" 
                          : "bg-red-950/40 text-red-400 border border-red-900/30 hover:bg-red-950"
                      }`}
                    >
                      {active ? "🟢 Disponível" : "🔴 Fora de Escala"}
                    </button>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}

        {/* SUB-TAB 4: CLIENTES CADASTRADOS & FICHA DE ESTILO */}
        {activeSubTab === "clientes" && (
          <motion.div
            key="clientes"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6 text-left"
          >
            <div className="bg-[#0b0c10] border border-zinc-900 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-white uppercase tracking-wider flex items-center gap-2">
                    Fichas Técnicas & Clientes <UserCheck className="w-5 h-5 text-[#d4af37]" />
                  </h3>
                  <p className="text-zinc-400 text-xs font-light mt-1">
                    Visualize o histórico de visitas, controle de fidelidade e preencha as preferências de corte e barba do cliente.
                  </p>
                  <div className="w-12 h-0.5 bg-[#d4af37] mt-3 rounded" />
                </div>
                
                {/* Search Bar */}
                <div className="relative max-w-xs w-full">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-600">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Buscar nome ou telefone..."
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-xs placeholder-zinc-700 focus:outline-none text-white transition-colors"
                  />
                </div>
              </div>

              {/* Clients Grid */}
              {(() => {
                const searchLower = clientSearch.toLowerCase();
                const filteredClients = clients.filter((c) => {
                  return c.nome.toLowerCase().includes(searchLower) || c.telefone.includes(searchLower) || (c.email && c.email.toLowerCase().includes(searchLower));
                });

                if (filteredClients.length === 0) {
                  return (
                    <div className="py-12 text-center text-zinc-500 text-sm italic">
                      Nenhum cliente encontrado para "{clientSearch}"
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredClients.map((c) => {
                      const clientBookingsCount = bookings.filter((b) => b.id_cliente === c.id).length;
                      const completedCount = bookings.filter((b) => b.id_cliente === c.id && b.status === "concluido").length;
                      
                      // Determine loyalty level
                      let badge = "Bronze";
                      let badgeStyle = "bg-zinc-900 text-zinc-400 border-zinc-800";
                      if (completedCount >= 6) {
                        badge = "VIP Ouro";
                        badgeStyle = "bg-amber-400/10 text-amber-400 border-amber-400/20";
                      } else if (completedCount >= 3) {
                        badge = "Frequente Prata";
                        badgeStyle = "bg-zinc-300/10 text-zinc-300 border-zinc-300/20";
                      }

                      return (
                        <div 
                          key={c.id}
                          className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 hover:border-zinc-800 transition-all duration-200 flex flex-col justify-between space-y-4 hover:shadow-lg hover:shadow-amber-500/[0.01]"
                        >
                          <div className="space-y-3">
                            <div className="flex justify-between items-start">
                              <h4 className="font-heading font-extrabold text-white text-base truncate uppercase pr-2">
                                {c.nome}
                              </h4>
                              <span className={`text-[9px] font-heading font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                                {badge}
                              </span>
                            </div>

                            <div className="space-y-1.5 text-xs font-light text-zinc-400">
                              <p className="flex items-center gap-2">
                                <Phone className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0" />
                                <span>{c.telefone}</span>
                              </p>
                              {c.email && (
                                <p className="flex items-center gap-2">
                                  <span className="text-zinc-600 font-bold font-mono">@</span>
                                  <span className="truncate">{c.email}</span>
                                </p>
                              )}
                            </div>

                            {/* Stylist preference preview */}
                            <div className="bg-zinc-900/30 rounded-lg p-2.5 border border-zinc-900/60 mt-2 text-left">
                              <span className="text-[9px] font-heading font-extrabold tracking-wider uppercase text-zinc-500 block mb-1 flex items-center gap-1">
                                <Notebook className="w-3 h-3 text-[#d4af37]" /> Ficha de Estilo do Cliente
                              </span>
                              <p className="text-[10px] text-zinc-300 italic line-clamp-2 leading-relaxed">
                                {c.observacoes || "Nenhuma anotação técnica registrada. Clique no botão abaixo para preencher."}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3 pt-3 border-t border-zinc-900">
                            <div className="grid grid-cols-2 gap-2 text-center">
                              <div className="bg-zinc-900/40 rounded-lg p-2 border border-zinc-900/60">
                                <span className="text-[9px] text-zinc-500 uppercase tracking-wider block">Cortes Feitos</span>
                                <strong className="text-sm font-heading font-extrabold text-white">{completedCount}</strong>
                              </div>
                              <div className="bg-zinc-900/40 rounded-lg p-2 border border-zinc-900/60 flex flex-col justify-center">
                                <span className="text-[9px] text-zinc-500 uppercase tracking-wider block">Última Visita</span>
                                <strong className="text-[11px] font-heading font-extrabold text-zinc-300 mt-1">
                                  {c.ultima_visita ? c.ultima_visita.split("-").reverse().join("/") : "Nunca"}
                                </strong>
                              </div>
                            </div>

                            {/* Open dossier editor */}
                            <button
                              onClick={() => handleOpenStyleDossier(c)}
                              className="w-full py-2 bg-zinc-900 hover:bg-[#d4af37]/10 hover:text-[#d4af37] border border-zinc-800 hover:border-[#d4af37]/20 rounded-lg text-[10px] font-heading uppercase font-bold tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Notebook className="w-3.5 h-3.5" />
                              Editar Ficha de Estilo
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

            </div>
          </motion.div>
        )}

        {/* SUB-TAB 5: GERENCIAR SERVIÇOS */}
        {activeSubTab === "servicos" && (
          <motion.div
            key="servicos"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left"
          >
            {/* Form Column */}
            <div className="lg:col-span-1">
              <div className="bg-[#0b0c10] border border-zinc-900 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-white uppercase tracking-wider">
                    {editingService ? "Editar Serviço" : "Novo Serviço"}
                  </h3>
                  <p className="text-zinc-400 text-xs font-light mt-1">
                    {editingService 
                      ? "Edite as informações do serviço de barbearia selecionado." 
                      : "Adicione um novo serviço de barbearia oferecido aos clientes."}
                  </p>
                  <div className="w-12 h-0.5 bg-[#d4af37] mt-3 rounded" />
                </div>

                {serviceSuccess ? (
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded-xl p-5 text-center space-y-2"
                  >
                    <Check className="w-8 h-8 mx-auto text-emerald-400 bg-emerald-500/10 p-1 border border-emerald-400/20 rounded-full" />
                    <h4 className="font-bold text-sm font-heading uppercase">
                      {editingService ? "Serviço Atualizado!" : "Serviço Adicionado!"}
                    </h4>
                    <p className="text-zinc-400 text-xs font-light">
                      {editingService 
                        ? "As alterações foram salvas com sucesso." 
                        : "O serviço já está disponível para agendamento."}
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!newServiceName.trim()) {
                      setServiceError("O nome do serviço é obrigatório.");
                      return;
                    }
                    const priceVal = parseFloat(newServicePrice.replace(",", "."));
                    if (isNaN(priceVal) || priceVal <= 0) {
                      setServiceError("Preço inválido.");
                      return;
                    }

                    if (editingService) {
                      const updatedService: Service = {
                        ...editingService,
                        nome: newServiceName.trim(),
                        preco: priceVal,
                        duracao_minutos: parseInt(newServiceDuration, 10) || 30,
                      };

                      const updatedServices = services.map((item) => 
                        item.id === editingService.id ? updatedService : item
                      );
                      setServices(updatedServices);
                      saveServiceToFirestore(updatedService);

                      setEditingService(null);
                      setNewServiceName("");
                      setNewServicePrice("");
                      setNewServiceDuration("30");
                      setServiceError("");
                      setServiceSuccess(true);
                      setTimeout(() => setServiceSuccess(false), 3000);
                    } else {
                      const newService: Service = {
                        id: "svc-" + Date.now(),
                        nome: newServiceName.trim(),
                        preco: priceVal,
                        duracao_minutos: parseInt(newServiceDuration, 10) || 30,
                        ativo: true
                      };

                      setServices((prev) => [...prev, newService]);
                      saveServiceToFirestore(newService);

                      setNewServiceName("");
                      setNewServicePrice("");
                      setNewServiceDuration("30");
                      setServiceError("");
                      setServiceSuccess(true);
                      setTimeout(() => setServiceSuccess(false), 3000);
                    }
                  }} className="space-y-4">
                    {serviceError && (
                      <div className="p-3 bg-red-950/40 border border-red-900/40 text-red-400 text-xs rounded-xl flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{serviceError}</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">
                        Nome do Serviço *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Alinhamento de Barba"
                        value={newServiceName}
                        onChange={(e) => setNewServiceName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm placeholder-zinc-700 focus:outline-none text-white transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">
                          Preço (R$) *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: 35,00"
                          value={newServicePrice}
                          onChange={(e) => setNewServicePrice(e.target.value)}
                          className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm placeholder-zinc-700 focus:outline-none text-white transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-zinc-500 text-[10px] uppercase font-heading tracking-widest block font-bold">
                          Duração *
                        </label>
                        <select
                          value={newServiceDuration}
                          onChange={(e) => setNewServiceDuration(e.target.value)}
                          className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-sm focus:outline-none text-white transition-colors"
                        >
                          <option value="15">15 minutos</option>
                          <option value="30">30 minutos</option>
                          <option value="45">45 minutos</option>
                          <option value="60">1 hora</option>
                          <option value="90">1h30</option>
                          <option value="120">2 horas</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#d4af37] hover:bg-[#d4af37]/90 text-black font-heading font-extrabold text-xs tracking-wider uppercase px-6 py-3.5 rounded-xl transition-all shadow-md cursor-pointer border-none"
                    >
                      {editingService ? (
                        <>
                          <Save className="w-4 h-4" />
                          Salvar Alterações
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          Adicionar Serviço
                        </>
                      )}
                    </button>

                    {editingService && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingService(null);
                          setNewServiceName("");
                          setNewServicePrice("");
                          setNewServiceDuration("30");
                          setServiceError("");
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-heading font-extrabold text-xs tracking-wider uppercase px-6 py-3.5 rounded-xl transition-all border border-zinc-850 cursor-pointer mt-2"
                      >
                        Cancelar Edição
                      </button>
                    )}
                  </form>
                )}
              </div>
            </div>

            {/* Services List Column */}
            <div className="lg:col-span-2">
              <div className="bg-[#0b0c10] border border-zinc-900 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-white uppercase tracking-wider">
                    Serviços Oferecidos
                  </h3>
                  <p className="text-zinc-400 text-xs font-light mt-1">
                    Ative, desative, edite ou exclua os serviços de barbearia registrados no sistema.
                  </p>
                  <div className="w-12 h-0.5 bg-[#d4af37] mt-3 rounded" />
                </div>

                <div className="space-y-3">
                  {services.map((s) => {
                    return (
                      <div 
                        key={s.id}
                        className={`bg-zinc-950 border rounded-xl p-5 flex items-center justify-between transition-all duration-300 ${
                          s.ativo ? "border-zinc-900" : "border-zinc-950 opacity-50"
                        }`}
                      >
                        <div className="space-y-1">
                          <h4 className="font-heading font-extrabold text-base text-white uppercase">{s.nome}</h4>
                          <div className="flex gap-4 text-xs font-light text-zinc-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-zinc-600" />
                              {s.duracao_minutos} min
                            </span>
                            <span className="text-[#d4af37] font-bold">
                              R$ {s.preco.toFixed(2).replace(".", ",")}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const updatedServices = services.map((item) => {
                                if (item.id === s.id) {
                                  const updated = { ...item, ativo: !item.ativo };
                                  saveServiceToFirestore(updated);
                                  return updated;
                                  }
                                return item;
                              });
                              setServices(updatedServices);
                            }}
                            className={`px-3 py-2 rounded-lg font-heading text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer ${
                              s.ativo 
                                ? "bg-emerald-950 text-emerald-400 border border-emerald-800/40 hover:bg-emerald-900" 
                                : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:bg-zinc-850"
                            }`}
                          >
                            {s.ativo ? "Ativo" : "Inativo"}
                          </button>

                          <button
                            onClick={() => {
                              setEditingService(s);
                              setNewServiceName(s.nome);
                              setNewServicePrice(s.preco.toString().replace(".", ","));
                              setNewServiceDuration(s.duracao_minutos.toString());
                              setServiceError("");
                            }}
                            title="Editar Serviço"
                            className="p-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-[#d4af37] rounded-lg transition-all cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => {
                              if (confirm(`Tem certeza de que deseja excluir o serviço "${s.nome}"?`)) {
                                const updatedServices = services.filter((item) => item.id !== s.id);
                                setServices(updatedServices);
                                deleteServiceFromFirestore(s.id);
                                if (editingService?.id === s.id) {
                                  setEditingService(null);
                                  setNewServiceName("");
                                  setNewServicePrice("");
                                  setNewServiceDuration("30");
                                }
                              }
                            }}
                            title="Excluir Serviço"
                            className="p-2 bg-red-950/40 border border-red-900/30 hover:bg-red-900 hover:border-red-700 text-red-400 rounded-lg transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
      </main>

      {/* CENTRAL STYLE DOSSIER (HAIR PROFILE) EDITOR MODAL */}
      <AnimatePresence>
        {selectedClientForModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0b0c10] border border-zinc-800 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col text-left"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-zinc-900 bg-zinc-950/60 flex justify-between items-center">
                <div className="space-y-0.5">
                  <span className="bg-[#d4af37]/10 text-[#d4af37] text-[9px] font-heading font-bold uppercase tracking-[2px] px-2.5 py-1 rounded border border-[#d4af37]/20 flex items-center gap-1.5 w-max">
                    <Notebook className="w-3 h-3" /> Ficha de Estilo Técnica
                  </span>
                  <h3 className="font-heading font-extrabold text-lg text-white uppercase mt-2">
                    {selectedClientForModal.nome}
                  </h3>
                </div>
                <button 
                  onClick={() => setSelectedClientForModal(null)}
                  className="p-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded-lg transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5 overflow-y-auto max-h-[60vh]">
                
                {/* Client contacts */}
                <div className="grid grid-cols-2 gap-4 text-xs bg-zinc-950 p-3 rounded-xl border border-zinc-900">
                  <div className="space-y-0.5">
                    <span className="text-zinc-500 font-bold uppercase tracking-wider text-[8px]">Telefone</span>
                    <p className="text-white font-medium">{selectedClientForModal.telefone}</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-zinc-500 font-bold uppercase tracking-wider text-[8px]">E-mail</span>
                    <p className="text-white font-medium truncate">{selectedClientForModal.email || "Sem e-mail"}</p>
                  </div>
                </div>

                {/* Observation / Notes Input */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-zinc-400 text-[10px] uppercase font-heading tracking-widest block font-bold">
                      Preferências, Estilos & Notas Técnicas
                    </label>
                    <span className="text-zinc-500 text-[9px]">Salva no perfil do cliente</span>
                  </div>
                  <textarea
                    rows={4}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder="Ex: Usa degradê navalhado nas laterais. Cabelo alto com textura no topo. Sempre aparar a barba no alinhamento quadrado. Gosta de pomada matte."
                    className="w-full px-4 py-3 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#d4af37] rounded-xl text-xs placeholder-zinc-700 focus:outline-none text-zinc-100 transition-colors resize-none leading-relaxed"
                  />
                </div>

                {/* Quick style tags */}
                <div className="space-y-2">
                  <label className="text-zinc-500 text-[9px] uppercase font-heading tracking-widest block font-bold">
                    Inserir Preferência Rápida (Toque para adicionar)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {STYLE_QUICK_TAGS.map((tag) => {
                      const isSelected = clientNotes.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleAddQuickTag(tag)}
                          className={`px-2 py-1.5 rounded-lg text-[9px] font-heading font-extrabold uppercase transition-all cursor-pointer ${
                            isSelected 
                              ? "bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40" 
                              : "bg-zinc-950 text-zinc-400 border border-zinc-900 hover:border-zinc-800 hover:text-white"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Booking History Stats */}
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 space-y-2.5">
                  <span className="text-zinc-500 text-[9px] uppercase font-heading tracking-widest font-bold block">Histórico de Visitas Recorrentes</span>
                  {(() => {
                    const clientBookings = bookings.filter((b) => b.id_cliente === selectedClientForModal.id);
                    if (clientBookings.length === 0) {
                      return <p className="text-[10px] text-zinc-600 italic">Nenhum histórico registrado no sistema.</p>;
                    }
                    return (
                      <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                        {clientBookings.map((b) => {
                          const svc = services.find((s) => s.id === b.id_servico);
                          return (
                            <div key={b.id} className="flex justify-between items-center text-[10px] border-b border-zinc-900 pb-1.5 last:border-0 last:pb-0">
                              <span className="text-zinc-400">{b.data.split("-").reverse().join("/")} — {b.horario}h</span>
                              <span className="text-zinc-300 font-bold truncate max-w-[150px]">{svc?.nome || "Corte"}</span>
                              <span className={`font-bold px-1.5 py-0.5 rounded text-[8px] uppercase ${
                                b.status === "concluido" ? "bg-emerald-950/40 text-emerald-400" : b.status === "nao_compareceu" ? "bg-zinc-900 text-zinc-500" : "bg-amber-950/40 text-amber-400"
                              }`}>
                                {b.status}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-zinc-900 bg-zinc-950/40 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedClientForModal(null)}
                  className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded-xl text-xs font-heading font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveStyleDossier}
                  className="px-5 py-2.5 bg-[#d4af37] hover:bg-[#d4af37]/90 text-black font-heading font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-1.5 border-none"
                >
                  <Save className="w-4 h-4" />
                  Salvar Ficha Técnica
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
