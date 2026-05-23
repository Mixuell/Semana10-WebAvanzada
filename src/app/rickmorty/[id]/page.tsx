import Image from 'next/image';
import Link from 'next/link';
import { Metadata } from 'next';
import { RickMortyCharacter, RickMortyListResponse } from '@/types/rickmorty';

interface Props {
  params: { id: string };
}

async function getCharacter(id: string): Promise<RickMortyCharacter> {
  const res = await fetch(`https://rickandmortyapi.com/api/character/${id}`, {
    next: { revalidate: 864000 }, // ISR: revalida cada 10 días
  });
  if (!res.ok) throw new Error('Personaje no encontrado');
  return res.json();
}

// SSG: genera rutas estáticas para TODOS los personajes en build
export async function generateStaticParams() {
  const allIds: { id: string }[] = [];
  let url: string | null = 'https://rickandmortyapi.com/api/character';

  while (url) {
    const res = await fetch(url);
    if (!res.ok) break;
    const data: RickMortyListResponse = await res.json();
    data.results.forEach((char) => allIds.push({ id: String(char.id) }));
    url = data.info.next;
  }

  return allIds;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const character = await getCharacter(id);
  return {
    title: `${character.name} - Rick and Morty`,
    description: `${character.species} — ${character.status}`,
  };
}

const statusColor: Record<string, string> = {
  Alive: 'text-green-400',
  Dead: 'text-red-400',
  unknown: 'text-gray-400',
};

const statusBg: Record<string, string> = {
  Alive: 'bg-green-500',
  Dead: 'bg-red-500',
  unknown: 'bg-gray-500',
};

export default async function CharacterDetail({ params }: Props) {
  const { id } = await params;
  const character = await getCharacter(id);

  return (
    <div className="p-8">
      <div className="max-w-3xl mx-auto bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border border-green-900">
        {/* Header */}
        <div className="bg-gradient-to-r from-black to-green-900 p-6 flex flex-col md:flex-row gap-6 items-center">
          <Image
            src={character.image}
            alt={character.name}
            width={200}
            height={200}
            className="rounded-xl border-4 border-green-500 shadow-lg"
          />
          <div>
            <h1 className="text-4xl font-bold text-white">{character.name}</h1>
            <p className="text-gray-400 text-lg mt-1">#{character.id}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`w-3 h-3 rounded-full ${statusBg[character.status]}`} />
              <span className={`font-semibold ${statusColor[character.status]}`}>
                {character.status}
              </span>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-300">
          <div className="space-y-3">
            <h3 className="text-green-400 font-bold text-xl mb-2">Información</h3>
            <p><span className="text-gray-500">Especie:</span> {character.species}</p>
            <p><span className="text-gray-500">Tipo:</span> {character.type || 'N/A'}</p>
            <p><span className="text-gray-500">Género:</span> {character.gender}</p>
            <p><span className="text-gray-500">Origen:</span> {character.origin.name}</p>
            <p><span className="text-gray-500">Ubicación actual:</span> {character.location.name}</p>
            <p><span className="text-gray-500">Creado:</span> {new Date(character.created).toLocaleDateString('es-ES')}</p>
          </div>
          <div>
            <h3 className="text-green-400 font-bold text-xl mb-2">
              Episodios ({character.episode.length})
            </h3>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
              {character.episode.map((ep) => {
                const epNum = ep.split('/').pop();
                return (
                  <span
                    key={ep}
                    className="bg-green-900 text-green-300 text-xs px-2 py-1 rounded-full"
                  >
                    Ep. {epNum}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 pb-8">
          <Link
            href="/rickmorty"
            className="inline-block bg-green-700 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition"
          >
            ← Volver a la lista
          </Link>
        </div>
      </div>
    </div>
  );
}