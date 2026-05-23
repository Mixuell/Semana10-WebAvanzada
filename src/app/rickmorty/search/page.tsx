'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { RickMortyCharacter, RickMortyListResponse } from '@/types/rickmorty';

export default function SearchPage() {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [gender, setGender] = useState('');
  const [results, setResults] = useState<RickMortyCharacter[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // CSR: búsqueda en tiempo real con useEffect
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      const params = new URLSearchParams();
      if (name) params.append('name', name);
      if (status) params.append('status', status);
      if (type) params.append('type', type);
      if (gender) params.append('gender', gender);

      const query = params.toString();
      if (!query) {
        setResults([]);
        return;
      }

      setLoading(true);
      setError('');

      fetch(`https://rickandmortyapi.com/api/character/?${query}`)
        .then((res) => {
          if (!res.ok) throw new Error('No se encontraron personajes');
          return res.json() as Promise<RickMortyListResponse>;
        })
        .then((data) => {
          setResults(data.results);
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setResults([]);
          setLoading(false);
        });
    }, 500); // debounce 500ms

    return () => clearTimeout(delayDebounce);
  }, [name, status, type, gender]);

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-green-400 mb-2">🔍 Buscar Personajes</h1>
        <p className="text-gray-400 mb-6">Búsqueda en tiempo real (CSR)</p>

        {/* Filtros */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <input
            type="text"
            placeholder="Nombre..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:outline-none focus:border-green-500"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:outline-none focus:border-green-500"
          >
            <option value="">Estado (todos)</option>
            <option value="alive">Alive</option>
            <option value="dead">Dead</option>
            <option value="unknown">Unknown</option>
          </select>
          <input
            type="text"
            placeholder="Tipo..."
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:outline-none focus:border-green-500"
          />
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:outline-none focus:border-green-500"
          >
            <option value="">Género (todos)</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="genderless">Genderless</option>
            <option value="unknown">Unknown</option>
          </select>
        </div>

        {/* Estados */}
        {loading && <p className="text-green-400 text-center text-xl">Buscando...</p>}
        {error && <p className="text-red-400 text-center text-xl">{error}</p>}
        {!loading && !error && results.length === 0 && (name || status || type || gender) && (
          <p className="text-gray-500 text-center text-xl">Sin resultados</p>
        )}
        {!loading && !error && results.length === 0 && !name && !status && !type && !gender && (
          <p className="text-gray-600 text-center text-xl">Escribe algo para buscar...</p>
        )}

        {/* Resultados */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {results.map((char) => (
            <Link
              key={char.id}
              href={`/rickmorty/${char.id}`}
              className="transform transition hover:scale-105"
            >
              <div className="bg-gray-800 rounded-xl overflow-hidden shadow-lg hover:shadow-green-900 cursor-pointer">
                <Image
                  src={char.image}
                  alt={char.name}
                  width={300}
                  height={300}
                  className="w-full h-40 object-cover"
                  priority={false}
                />
                <div className="p-3">
                  <h2 className="text-white font-bold text-sm truncate">{char.name}</h2>
                  <p className="text-gray-400 text-xs">{char.status} — {char.species}</p>
                  <p className="text-gray-500 text-xs">#{char.id}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}