import React from "react";
import { DollarSign, Award, Flame } from "lucide-react";
import { Booking, Barber } from "../../types";

interface BarberMetric {
  id: string;
  nome: string;
  foto: string;
  cutsCount: number;
  earnings: number;
  ticketMedio: number;
}

interface FinanceiroTabProps {
  bookingsToday: Booking[];
  pendingToday: Booking[];
  revenueToday: number;
  projectedRevenueToday: number;
  bookingsMonth: Booking[];
  pendingMonth: Booking[];
  revenueMonth: number;
  ticketMedioHoje: number;
  showRateToday: number;
  occupancyRateToday: number;
  barberMetrics: BarberMetric[];
  selectedDate: string;
}

export const FinanceiroTab: React.FC<FinanceiroTabProps> = ({
  bookingsToday,
  pendingToday,
  revenueToday,
  projectedRevenueToday,
  bookingsMonth,
  pendingMonth,
  revenueMonth,
  ticketMedioHoje,
  showRateToday,
  occupancyRateToday,
  barberMetrics,
  selectedDate,
}) => {
  return (
    <div className="space-y-8 text-left animate-fadeIn">
      {/* Header */}
      <div className="bg-[#0b0c10] border border-zinc-900 rounded-2xl p-6 shadow-xl space-y-2">
        <h3 className="font-heading font-extrabold text-lg text-white uppercase tracking-wider flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-[#d4af37]" /> Demonstrativo Financeiro & Rankings
        </h3>
        <p className="text-zinc-400 text-xs font-light">
          Acompanhe em tempo real o faturamento diário, as taxas de fidelidade e compare o desempenho de vendas da sua equipe de barbeiros.
        </p>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* DAILY OCCUPANCY */}
        <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-5 shadow-lg space-y-3 text-left relative overflow-hidden group hover:border-zinc-800 transition-all">
          <span className="text-[10px] text-zinc-500 font-heading uppercase tracking-wider block">Ocupação da Agenda</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white font-heading">{bookingsToday.length}</span>
            <span className="text-[10px] text-zinc-500 font-light">({pendingToday.length} pendentes)</span>
          </div>
          <div className="w-full bg-zinc-900 h-1 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-amber-500 to-[#d4af37] h-full rounded-full transition-all duration-500"
              style={{ width: `${occupancyRateToday}%` }}
            />
          </div>
          <div className="text-[10px] text-zinc-400 font-light flex justify-between">
            <span>
              Ocupado hoje: <strong className="text-amber-400 font-bold">{occupancyRateToday}%</strong>
            </span>
          </div>
        </div>

        {/* REVENUE TODAY */}
        <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-5 shadow-lg space-y-3 text-left relative overflow-hidden group hover:border-zinc-800 transition-all">
          <span className="text-[10px] text-emerald-400/80 font-heading uppercase tracking-wider block">Faturamento Hoje</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs text-zinc-500">R$</span>
            <span className="text-3xl font-black text-emerald-400 font-heading">
              {revenueToday.toFixed(0)}
            </span>
          </div>
          <div className="w-full bg-zinc-900 h-1 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(
                  100,
                  (revenueToday / Math.max(1, revenueToday + projectedRevenueToday)) * 100
                )}%`,
              }}
            />
          </div>
          <p className="text-[10px] text-zinc-500 font-light flex justify-between">
            <span>
              Projetado: <strong>R$ {(revenueToday + projectedRevenueToday).toFixed(0)}</strong>
            </span>
          </p>
        </div>

        {/* BOOKINGS MONTH */}
        <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-5 shadow-lg space-y-3 text-left relative overflow-hidden group hover:border-zinc-800 transition-all">
          <span className="text-[10px] text-zinc-500 font-heading uppercase tracking-wider block font-bold">
            Agendamentos no Mês
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white font-heading">{bookingsMonth.length}</span>
            <span className="text-[10px] text-zinc-500 font-light">({pendingMonth.length} ativos)</span>
          </div>
          <div className="text-[10px] text-zinc-400 font-light pt-1 border-t border-zinc-900/60 flex justify-between">
            <span>
              Comparecimento: <strong className="text-emerald-400 font-bold">{showRateToday.toFixed(0)}%</strong>
            </span>
          </div>
        </div>

        {/* MONTH REVENUE */}
        <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-5 shadow-lg space-y-3 text-left relative overflow-hidden group hover:border-zinc-800 transition-all">
          <span className="text-[10px] text-amber-400/85 font-heading uppercase tracking-wider block font-bold">
            Faturamento do Mês
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs text-zinc-500 font-bold">R$</span>
            <span className="text-3xl font-black text-amber-400 font-heading">
              {revenueMonth.toFixed(0)}
            </span>
          </div>
          <div className="text-[10px] text-zinc-500 font-light pt-1 border-t border-zinc-900/60 flex justify-between items-center">
            <span>
              Ticket Médio: <strong className="text-zinc-300">R$ {ticketMedioHoje.toFixed(0)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* LEADERBOARD RANKINGS */}
      <div className="bg-[#0c0c0f] border border-zinc-900 rounded-2xl p-6 shadow-xl text-left space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-zinc-900 pb-4 gap-4">
          <div className="space-y-0.5">
            <h3 className="font-heading text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#d4af37]" /> Ranking de Faturamento da Equipe
            </h3>
            <p className="text-zinc-500 text-[11px]">
              Rankings baseados em faturamento acumulado de serviços concluídos este mês.
            </p>
          </div>
          <span className="bg-[#d4af37]/10 text-[#d4af37] text-[9px] font-bold px-2.5 py-1.5 rounded border border-[#d4af37]/20 flex items-center gap-1 self-start sm:self-center">
            <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> Corrida do Ouro Barbearia Club
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {barberMetrics.map((metrics, index) => {
            const isLeader = index === 0 && metrics.earnings > 0;
            return (
              <div
                key={metrics.id}
                className={`bg-zinc-950/80 rounded-xl p-4 border transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                  isLeader
                    ? "border-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.08)] bg-gradient-to-br from-zinc-950 to-[#12110c]"
                    : "border-zinc-900 hover:border-zinc-800"
                }`}
              >
                {isLeader && (
                  <div className="absolute top-0 right-0 bg-[#d4af37] text-black font-extrabold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-bl">
                    🏆 Líder do Mês
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={metrics.foto}
                      alt={metrics.nome}
                      referrerPolicy="no-referrer"
                      className={`w-11 h-11 rounded-full object-cover border ${
                        isLeader ? "border-[#d4af37] scale-105" : "border-zinc-800"
                      }`}
                    />
                    <div
                      className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center font-heading text-[10px] font-black shadow-md ${
                        index === 0
                          ? "bg-[#d4af37] text-black"
                          : index === 1
                          ? "bg-zinc-300 text-black"
                          : index === 2
                          ? "bg-amber-700 text-white"
                          : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {index + 1}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-white font-heading font-extrabold text-xs uppercase truncate max-w-[120px]">
                      {metrics.nome.split(" ")[0]}
                    </h4>
                    <span className="text-zinc-500 text-[9px] block">
                      Serviços: <strong className="text-zinc-300">{metrics.cutsCount}</strong>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 mt-3 border-t border-zinc-900/60 text-[10px]">
                  <div>
                    <span className="text-zinc-500 text-[8px] uppercase block tracking-wide">Faturamento</span>
                    <strong className="text-emerald-400 font-mono">R$ {metrics.earnings.toFixed(0)}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[8px] uppercase block tracking-wide">Ticket Médio</span>
                    <strong className="text-[#d4af37] font-mono">R$ {metrics.ticketMedio.toFixed(0)}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
