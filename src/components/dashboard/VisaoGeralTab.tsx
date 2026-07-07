import React from "react";
import { Calendar, DollarSign, Users, TrendingUp, Share2, Grid } from "lucide-react";
import { Booking, Client, Service, Barber } from "../../types";

interface VisaoGeralTabProps {
  bookingsToday: Booking[];
  pendingToday: Booking[];
  revenueToday: number;
  projectedRevenueToday: number;
  clients: Client[];
  services: Service[];
  barbers: Barber[];
  shareCopied: boolean;
  handleCopyShareLink: () => void;
  setActiveSubTab: (tab: any) => void;
  getClientInfo: (id_cliente: string) => Client;
  bookings: Booking[];
}

export const VisaoGeralTab: React.FC<VisaoGeralTabProps> = ({
  bookingsToday,
  pendingToday,
  revenueToday,
  projectedRevenueToday,
  clients,
  services,
  barbers,
  shareCopied,
  handleCopyShareLink,
  setActiveSubTab,
  getClientInfo,
  bookings,
}) => {
  // Calculate dynamic service popularity
  const servicePopularity = services
    .map((svc) => {
      const count = bookings.filter((b) => b.id_servico === svc.id).length;
      return {
        ...svc,
        bookingCount: count,
      };
    })
    .sort((a, b) => b.bookingCount - a.bookingCount);

  return (
    <div className="space-y-8 text-left animate-fadeIn">
      {/* TOP HEADER ROW */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-zinc-900 pb-5">
        <div className="space-y-1">
          <span className="text-[10px] text-[#d4af37] font-heading font-extrabold uppercase tracking-[3px] block">
            Visão Geral
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-black text-white uppercase tracking-tight leading-none">
            Dashboard
          </h2>
        </div>

        {/* Status indicator and user profile */}
        <div className="flex items-center gap-3 self-end sm:self-center">
          <div className="flex items-center gap-2.5 bg-[#0d0d11] border border-zinc-900 rounded-xl px-3 py-1.5 pl-2">
            <div className="w-8 h-8 rounded-lg border border-[#d4af37]/30 overflow-hidden shadow-md">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&q=80"
                alt="Klebson Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-left leading-none">
              <span className="text-white font-heading text-[11px] font-bold uppercase tracking-wider block">
                Klebson P.
              </span>
              <span className="text-zinc-500 text-[8px] font-bold uppercase tracking-widest block mt-0.5">
                Master Barber
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* CARD 1 */}
        <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-6 shadow-xl space-y-4 text-left relative overflow-hidden group hover:border-zinc-800 transition-all">
          <div className="absolute top-4 right-4 text-zinc-800/40 group-hover:text-zinc-800/60 transition-colors">
            <Calendar className="w-12 h-12 stroke-[1.5px]" />
          </div>
          <span className="text-[10px] text-zinc-500 font-heading uppercase tracking-[2px] font-bold block">
            Agendamentos Hoje
          </span>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl sm:text-5xl font-black text-white font-heading tracking-tight leading-none">
              {bookingsToday.length}
            </span>
            <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-0.5 shadow-sm">
              <TrendingUp className="w-3 h-3 text-emerald-400" /> +12%
            </span>
          </div>
          <p className="text-[10px] text-zinc-500 font-light leading-tight">
            Com <strong className="text-zinc-300 font-medium">{pendingToday.length} pendentes</strong> para finalização hoje.
          </p>
        </div>

        {/* CARD 2 */}
        <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-6 shadow-xl space-y-4 text-left relative overflow-hidden group hover:border-zinc-800 transition-all">
          <div className="absolute top-4 right-4 text-zinc-800/40 group-hover:text-zinc-800/60 transition-colors">
            <DollarSign className="w-12 h-12 stroke-[1.5px]" />
          </div>
          <span className="text-[10px] text-zinc-500 font-heading uppercase tracking-[2px] font-bold block">
            Faturamento Previsto
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-white/50 font-heading tracking-tight mr-1">R$</span>
            <span className="text-4xl sm:text-5xl font-black text-white font-heading tracking-tight leading-none">
              {Math.round(revenueToday + projectedRevenueToday)}
            </span>
            <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-0.5 shadow-sm ml-2">
              <TrendingUp className="w-3 h-3 text-emerald-400" /> +8%
            </span>
          </div>
          <p className="text-[10px] text-zinc-500 font-light leading-tight">
            Realizado: <strong className="text-emerald-400 font-medium">R$ {revenueToday.toFixed(0)}</strong> • Pendente: <strong className="text-amber-400 font-medium">R$ {projectedRevenueToday.toFixed(0)}</strong>
          </p>
        </div>

        {/* CARD 3 */}
        <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-6 shadow-xl space-y-4 text-left relative overflow-hidden group hover:border-zinc-800 transition-all sm:col-span-2 lg:col-span-1">
          <div className="absolute top-4 right-4 text-zinc-800/40 group-hover:text-zinc-800/60 transition-colors">
            <Users className="w-12 h-12 stroke-[1.5px]" />
          </div>
          <span className="text-[10px] text-zinc-500 font-heading uppercase tracking-[2px] font-bold block">
            Novos Clientes
          </span>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl sm:text-5xl font-black text-white font-heading tracking-tight leading-none">
              {clients.length}
            </span>
            <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-0.5 shadow-sm">
              <TrendingUp className="w-3 h-3 text-emerald-400" /> +15%
            </span>
          </div>
          <p className="text-[10px] text-zinc-500 font-light leading-tight">
            Total de perfis cadastrados no sistema do Barbearia Club.
          </p>
        </div>
      </div>

      {/* TWO PANEL GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* WIDGET 1: PRÓXIMOS CLIENTES */}
        <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-6 shadow-2xl text-left flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-900 pb-4 mb-4">
              <h4 className="font-heading text-sm font-extrabold text-white uppercase tracking-wider">
                Próximos Clientes
              </h4>
              <button
                onClick={() => setActiveSubTab("agenda")}
                className="text-[#d4af37] text-xs font-heading font-bold uppercase tracking-wider hover:underline transition-all cursor-pointer flex items-center gap-1"
              >
                Ver Agenda
              </button>
            </div>

            {(() => {
              const todayAppts = bookingsToday.filter((b) => b.status === "agendado");
              todayAppts.sort((a, b) => a.horario.localeCompare(b.horario));

              if (todayAppts.length === 0) {
                return (
                  <div className="py-14 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-zinc-900/50 border border-zinc-800 flex items-center justify-center text-zinc-600">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-zinc-500 text-xs font-light">Sem agendamentos para hoje.</p>
                    </div>
                  </div>
                );
              }

              return (
                <div className="space-y-3.5">
                  {todayAppts.slice(0, 4).map((appt) => {
                    const client = getClientInfo(appt.id_cliente);
                    const service = services.find((s) => s.id === appt.id_servico);
                    const barber = barbers.find((b) => b.id === appt.id_barbeiro);

                    return (
                      <div
                        key={appt.id}
                        className="flex items-center justify-between bg-zinc-950/60 hover:bg-zinc-900/30 border border-zinc-900 rounded-xl p-3.5 transition-all group/row"
                      >
                        <div className="flex items-center gap-3">
                          <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 font-heading text-xs font-black text-[#d4af37] select-none text-center">
                            {appt.horario}
                          </div>

                          <div className="text-left">
                            <h5 className="font-heading text-xs font-bold text-white uppercase tracking-wide">
                              {client.nome}
                            </h5>
                            <span className="text-[10px] text-zinc-500 font-light block">
                              ✂️ {service?.nome || "Corte"}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[9px] bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-zinc-400 font-medium uppercase">
                            {barber?.nome.split(" ")[0] || "Equipe"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>

          <p className="text-[9px] text-zinc-600 font-light mt-4 pt-3 border-t border-zinc-900/50 text-center uppercase tracking-wider">
            Toque em "Ver Agenda" para gerenciar todos os horários e escalas da barbearia
          </p>
        </div>

        {/* WIDGET 2: DESEMPENHO DE SERVIÇOS */}
        <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-6 shadow-2xl text-left flex flex-col justify-between min-h-[350px]">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-900 pb-4 mb-4">
              <h4 className="font-heading text-sm font-extrabold text-white uppercase tracking-wider">
                Desempenho de Serviços
              </h4>
              <span className="text-zinc-500 text-[10px] font-heading font-extrabold uppercase tracking-widest bg-zinc-950 px-2.5 py-1 rounded border border-zinc-900">
                Popularidade
              </span>
            </div>

            <div className="space-y-4">
              {servicePopularity.slice(0, 4).map((item) => {
                return (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-heading font-bold text-white uppercase tracking-wide">
                        {item.nome}
                      </span>
                      <span className="text-zinc-400 font-light font-mono">
                        {item.bookingCount} agendamentos
                      </span>
                    </div>

                    <div className="w-full h-1 bg-zinc-900/80 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#d4af37]/60 to-[#d4af37] rounded-full transition-all"
                        style={{
                          width: `${Math.max(
                            4,
                            Math.min(100, (item.bookingCount / Math.max(1, bookings.length)) * 150)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="text-[9px] text-zinc-600 font-light mt-4 pt-3 border-t border-zinc-900/50 text-center uppercase tracking-wider">
            Estatísticas calculadas automaticamente a partir de todos os registros históricos de faturamento
          </p>
        </div>
      </div>
    </div>
  );
};
