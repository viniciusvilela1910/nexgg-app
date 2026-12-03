import {FormEvent, useMemo, useState} from 'react';
import {AlertTriangle, Flag, MessageSquare, Send, Star} from 'lucide-react';
import {CommunityReview, Game} from '../types';

interface CommunitySectionProps {
  games: Game[];
  reviews: CommunityReview[];
  authorAccountId: string | null;
  authorNickname: string;
  onAddReview: (review: CommunityReview) => void;
  onReportReview: (reviewId: string, reason: string) => void;
  onSelectGame: (gameId: string) => void;
}

const REPORT_REASONS = [
  'Spam ou autopromoção',
  'Linguagem ofensiva ou assédio',
  'Spoiler sem aviso',
  'Informação falsa',
];

export function CommunitySection({
  games,
  reviews,
  authorAccountId,
  authorNickname,
  onAddReview,
  onReportReview,
  onSelectGame,
}: CommunitySectionProps) {
  const [selectedGameId, setSelectedGameId] = useState<string>(games[0]?.id || '');
  const [filterGameId, setFilterGameId] = useState<string>('Todos');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [submittedNote, setSubmittedNote] = useState('');

  const visibleReviews = useMemo(() => {
    const base =
      filterGameId === 'Todos'
        ? reviews
        : reviews.filter((r) => r.gameId === filterGameId);
    return [...base].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [reviews, filterGameId]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedGameId || !comment.trim()) return;

    const newReview: CommunityReview = {
      id: `rev-${Date.now()}`,
      gameId: selectedGameId,
      authorAccountId,
      authorNickname: authorNickname || 'Jogador NEXGG',
      rating,
      comment: comment.trim(),
      createdAt: new Date().toLocaleDateString('pt-BR'),
      reported: false,
    };

    onAddReview(newReview);
    setComment('');
    setRating(5);
    setSubmittedNote('Avaliação publicada na Comunidade.');
    window.setTimeout(() => setSubmittedNote(''), 3000);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            Comunidade NEXGG
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Avalie jogos, compartilhe análises e ajude a moderação denunciando comentários impróprios.
          </p>
        </div>

        <select
          value={filterGameId}
          onChange={(e) => setFilterGameId(e.target.value)}
          aria-label="Filtrar avaliações por jogo"
          className="h-10 rounded-xl border border-white/10 bg-[#141424] px-3 text-xs text-white focus:border-[#9D4EDD] focus:outline-none"
        >
          <option value="Todos">Todos os jogos ({reviews.length})</option>
          {games.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      {/* Write Review Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-white/10 bg-[#0E0E1A] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
            <MessageSquare className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
            <span>Publicar Avaliação de Jogo</span>
          </h3>
          {submittedNote && (
            <span className="text-xs font-semibold text-emerald-400">{submittedNote}</span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Jogo avaliado
            </span>
            <select
              value={selectedGameId}
              onChange={(e) => setSelectedGameId(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/10 bg-[#141424] px-3 text-sm text-white focus:border-[#9D4EDD] focus:outline-none"
            >
              {games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-400">
              Nota ({rating} de 5)
            </span>
            <div className="flex h-11 items-center gap-1.5 rounded-xl border border-white/10 bg-[#141424] px-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Dar nota ${star}`}
                  className="p-1 text-amber-400 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-slate-400">
            Seu comentário ({authorNickname})
          </span>
          <textarea
            required
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Escreva sua análise honesta sobre jogabilidade, desempenho ou competitivo..."
            className="w-full rounded-xl border border-white/10 bg-[#141424] p-3 text-sm text-white placeholder:text-slate-500 focus:border-[#9D4EDD] focus:outline-none"
          />
        </label>

        <button
          type="submit"
          className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D4EDD] px-5 text-xs font-semibold text-white hover:bg-[#8B3FD0]"
        >
          <Send className="h-4 w-4" />
          <span>Publicar comentário</span>
        </button>
      </form>

      {/* Reviews List */}
      {visibleReviews.length === 0 ? (
        <div className="rounded-3xl border border-white/8 bg-[#0E0E1A] p-8 text-center">
          <p className="text-sm font-semibold text-white">
            Nenhuma avaliação registrada ainda
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Seja o primeiro a avaliar um título da base acima.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleReviews.map((rev) => {
            const game = games.find((g) => g.id === rev.gameId);
            return (
              <article
                key={rev.id}
                className="rounded-2xl border border-white/8 bg-[#0E0E1A] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-white">
                      {rev.authorNickname}
                    </span>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    {game && (
                      <button
                        type="button"
                        onClick={() => onSelectGame(game.id)}
                        className="font-semibold text-[#C77DFF] hover:underline"
                      >
                        {game.name}
                      </button>
                    )}
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      {rev.createdAt}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 font-mono text-xs font-bold text-amber-300 tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>{rev.rating}/5</span>
                  </div>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                  {rev.comment}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/6 pt-2.5">
                  {rev.reported ? (
                    <span className="flex items-center gap-1.5 text-xs font-medium text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Enviado para moderação ({rev.reportReason})</span>
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500">
                      Comentário da comunidade
                    </span>
                  )}

                  {!rev.reported && (
                    <button
                      type="button"
                      onClick={() =>
                        setReportingId((prev) => (prev === rev.id ? null : rev.id))
                      }
                      className="flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#141424] px-2.5 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-300"
                    >
                      <Flag className="h-3 w-3" />
                      <span>Denunciar</span>
                    </button>
                  )}
                </div>

                {reportingId === rev.id && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-rose-400/25 bg-[#18111D] p-3">
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="h-9 flex-1 rounded-lg border border-white/10 bg-[#10101A] px-2.5 text-xs text-white focus:outline-none"
                    >
                      {REPORT_REASONS.map((reason) => (
                        <option key={reason} value={reason}>
                          {reason}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        onReportReview(rev.id, reportReason);
                        setReportingId(null);
                      }}
                      className="h-9 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-500"
                    >
                      Confirmar denúncia
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
