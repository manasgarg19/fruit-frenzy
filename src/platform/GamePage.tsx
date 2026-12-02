import { Suspense } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { LoadingScreen } from '../components/LoadingScreen';
import { findGame, PLATFORM_NAME } from './games';

/** /games/:slug — loads the chosen game. Unknown slugs go back to the game list. */
export function GamePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const game = findGame(slug);
  if (!game) return <Navigate to="/" replace />;

  const { Screen } = game;
  return (
    <>
      <title>{`${game.title} – ${PLATFORM_NAME}`}</title>
      <Suspense fallback={<LoadingScreen />}>
        {/* Keyed by game so switching games always mounts a fresh instance. */}
        <Screen key={game.slug} onExit={() => navigate('/')} />
      </Suspense>
    </>
  );
}
