import React, { useEffect, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import {
  StudioScreen,
  StudioTopBar,
  StudioHeadline,
  StudioCard,
  StudioStatStrip,
  StudioButton
} from '../components/studio';

const OBSTACLES = ['OOM error', 'Hallucination', 'Data drift', 'Gradient explode'];

export const GamesApp: React.FC = () => {
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(140);
  const [playerY, setPlayerY] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [obstacleX, setObstacleX] = useState(300);
  const [obstacleType, setObstacleType] = useState(OBSTACLES[0]);
  const [over, setOver] = useState(false);

  const start = () => {
    setPlaying(true);
    setOver(false);
    setScore(0);
    setObstacleX(300);
    setPlayerY(0);
  };

  const jump = () => {
    if (!playing) {
      start();
      return;
    }
    if (jumping || over) return;
    setJumping(true);
    setPlayerY(75);
    window.setTimeout(() => {
      setPlayerY(0);
      setJumping(false);
    }, 550);
  };

  // Back leaves a running game for the start screen before it leaves the app.
  useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (!playing && !over) return;
      event.preventDefault();
      setPlaying(false);
      setOver(false);
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [playing, over]);

  useEffect(() => {
    if (!playing || over) return;

    const interval = window.setInterval(() => {
      setObstacleX((prev) => {
        if (prev < -20) {
          setScore((current) => {
            const next = current + 10;
            if (next > best) setBest(next);
            return next;
          });
          setObstacleType(OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)]);
          return 320;
        }
        // Player sits at x 40 with a 30px body; the obstacle is 30px wide.
        if (prev > 25 && prev < 65 && playerY < 40) {
          setOver(true);
          setPlaying(false);
        }
        return prev - 8;
      });
    }, 30);

    return () => window.clearInterval(interval);
  }, [playing, over, playerY, best]);

  return (
    <StudioScreen>
      <StudioTopBar />
      <StudioHeadline title="Neural dash" caption="Jump the failures that break a training run." />

      <StudioStatStrip
        stats={[
          { value: String(score), label: 'Score' },
          { value: String(best), label: 'Best' },
          { value: over ? 'Crashed' : playing ? 'Running' : 'Ready', label: 'State' }
        ]}
      />

      <div
        role="button"
        tabIndex={0}
        onClick={jump}
        onKeyDown={(event) => {
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            jump();
          }
        }}
        className="relative w-full overflow-hidden"
        style={{
          height: 260,
          borderRadius: 'var(--st-radius)',
          background: 'var(--st-surface)',
          border: 'var(--st-card-border)',
          boxShadow: 'var(--st-shadow)',
          cursor: 'pointer'
        }}
      >
        {/* Ground */}
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 22,
            height: 1,
            background: 'var(--st-line)'
          }}
        />

        {/* Obstacle */}
        <div
          className="st-chip"
          style={{
            position: 'absolute',
            bottom: 23,
            left: obstacleX,
            height: 30,
            borderRadius: 8,
            background: 'var(--st-ink)',
            borderColor: 'var(--st-ink)',
            color: 'var(--st-bg)',
            fontSize: 10,
            fontWeight: 600
          }}
        >
          {obstacleType}
        </div>

        {/* Player */}
        <div
          style={{
            position: 'absolute',
            left: 34,
            bottom: 23 + playerY,
            width: 34,
            height: 34,
            borderRadius: 11,
            background: 'var(--st-ink)',
            color: 'var(--st-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.02em',
            transition: 'bottom 120ms ease-out'
          }}
        >
          AI
        </div>

        {!playing && !over ? (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center"
            style={{ padding: 22, background: 'rgba(245,245,247,0.82)', backdropFilter: 'blur(6px)' }}
          >
            <span className="st-dashed flex items-center justify-center" style={{ width: 54, height: 54, borderRadius: 18, color: 'var(--st-ink)' }}>
              <Trophy size={22} strokeWidth={1.7} />
            </span>
            <p className="st-heading">Tap to start</p>
            <p className="st-caption" style={{ maxWidth: 210 }}>
              One tap jumps. Clear four failures in a row to build a streak.
            </p>
          </div>
        ) : null}

        {over ? (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center"
            style={{ padding: 22, background: 'rgba(245,245,247,0.92)', backdropFilter: 'blur(6px)' }}
          >
            <p className="st-heading">Run ended</p>
            <p className="st-caption">Hit: {obstacleType}</p>
            <p className="st-row__title" style={{ fontSize: 17, marginTop: 4 }}>{score} points</p>
            <div style={{ marginTop: 10 }}>
              <StudioButton
                variant="solid"
                icon={<RotateCcw size={15} strokeWidth={2} />}
                onClick={start}
              >
                Run again
              </StudioButton>
            </div>
          </div>
        ) : null}
      </div>

      <StudioButton variant="solid" full onClick={jump}>
        {playing ? 'Jump' : 'Start the run'}
      </StudioButton>

      <StudioCard>
        <p className="st-body">
          The four obstacles are the failures this portfolio actually documents handling: out-of-memory runs,
          hallucinated figures, training data drift, and exploding gradients.
        </p>
      </StudioCard>
    </StudioScreen>
  );
};
