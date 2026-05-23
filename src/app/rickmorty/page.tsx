import Image from 'next/image';
import Link from 'next/link';
import { RickMortyListResponse } from '@/types/rickmorty';

// SSG: caché forzado, se genera en build y nunca expira automáticamente
async function getAllCharacters() {
  const allCharacters = [];
  let url: string | null = 'https://rickandmortyapi.com/api/character';

  while (url) {
    const res = await fetch(url, { cache: 'force-cache' }); // SSG
    if (!res.ok) break;
    const data: RickMortyListResponse = await res.json();
    allCharacters.push(...data.results);
    url = data.info.next;
  }

  return allCharacters;
}

const statusColor: Record<string, string> = {
  Alive: 'bg-green-500',
  Dead: 'bg-red-500',
  unknown: 'bg-gray-500',
};

export default async function RickMortyPage() {
  const characters = await getAllCharacters();

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-green-400 mb-2">
          Personajes de Rick and Morty
        </h1>
        <p className="text-gray-400 mb-8">
          {characters.length} personajes encontrados (SSG - caché forzado)
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {characters.map((char) => (
            <Link
              key={char.id}
              href={`/rickmorty/${char.id}`}
              className="transform transition hover:scale-105"
            >
              <div className="bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-green-900 hover:shadow-lg cursor-pointer">
                <Image
                  src={char.image}
                  alt={char.name}
                  width={300}
                  height={300}
                  className="w-full h-40 object-cover"
                  priority={false} // Lazy Loading
                />
                <div className="p-3">
                  <h2 className="text-white font-bold text-sm truncate">{char.name}</h2>
                  <div className="flex items-center gap-1 mt-1">
                    <span className={`w-2 h-2 rounded-full ${statusColor[char.status]}`} />
                    <span className="text-gray-400 text-xs">{char.status} — {char.species}</span>
                  </div>
                  <p className="text-gray-500 text-xs mt-1">#{char.id}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}