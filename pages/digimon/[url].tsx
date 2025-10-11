import { useRouter } from 'next/router';
import { useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Geist, Geist_Mono } from 'next/font/google';
import digimonData from '../../public/data/digimon-data.json';
import parsedData from '../../public/data/parsed.json';
import { getImageUrl, getDigimonImagePath } from '../../utils/digimon';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

interface Skill {
  name: string;
  description: string;
  spCost: number;
  accuracy: string;
  critRate: string;
  power: number;
  icon: string;
}

interface Evolution {
  name: string;
  requirements?: string[];
}

interface Digimon {
  number: string;
  name: string;
  image: string;
  type: string;
  typeImage: string;
  stage: string;
  link: string;
  personality: string;
  requirements: string[];
  'de-digivolutions': Evolution[];
  digivolutions: Evolution[];
  baseSkills: Skill[];
  attachmentSkills: Skill[];
  resistances: {
    [key: string]: number;
  };
}

const resistanceColors: { [key: string]: string } = {
  fire: 'text-red-400',
  water: 'text-blue-400',
  plant: 'text-green-400',
  ice: 'text-cyan-400',
  elec: 'text-yellow-400',
  earth: 'text-amber-700',
  steel: 'text-gray-400',
  wind: 'text-teal-400',
  light: 'text-white',
  dark: 'text-purple-400',
  null: 'text-gray-500',
};

export default function DigimonDetail() {
  const router = useRouter();
  const { url } = router.query;

  const digimon = useMemo(() => {
    if (!url || typeof url !== 'string') return null;
    return digimonData.find((d: any) => getImageUrl(d.name) === url) as Digimon | undefined;
  }, [url]);

  const evolutionData = useMemo(() => {
    if (!digimon) return null;
    return parsedData.find((d: any) => d.name === digimon.name);
  }, [digimon]);

  if (!digimon) {
    return (
      <div
        className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen bg-gray-900 text-white`}
      >
        <div className="container mx-auto p-8">
          <div className="text-center text-gray-400 mt-8">
            {url ? 'Digimon not found' : 'Loading...'}
          </div>
        </div>
      </div>
    );
  }

  const getResistanceColor = (value: number) => {
    if (value < 0.5) return 'text-green-400'; // Resistant
    if (value === 0.5) return 'text-blue-400'; // Strong resistance
    if (value === 1) return 'text-gray-400'; // Neutral
    if (value === 1.5) return 'text-orange-400'; // Weak
    return 'text-red-400'; // Very weak
  };

  const getResistanceLabel = (value: number) => {
    if (value < 0.5) return 'Immune';
    if (value === 0.5) return 'Resistant';
    if (value === 1) return 'Neutral';
    if (value === 1.5) return 'Weak';
    return 'Very Weak';
  };

  return (
    <div
      className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen bg-gray-900 text-white`}
    >
      <div className="container mx-auto p-8">
        <Link href="/" className="text-blue-400 hover:underline mb-4 inline-block">
          ← Back to Digimon List
        </Link>

        {/* Header Section */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Digimon Image */}
            <div className="flex-shrink-0">
              <div className="relative w-48 h-48 mx-auto md:mx-0">
                <Image
                  src={getDigimonImagePath(digimon.name)}
                  alt={digimon.name}
                  fill
                  className="object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = digimon.image;
                  }}
                />
              </div>
            </div>

            {/* Basic Info */}
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-2">{digimon.name}</h1>
              <div className="text-sm text-gray-400 mb-4">#{digimon.number}</div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-gray-400">Type</div>
                  <div className="text-lg font-semibold">{digimon.type}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Stage</div>
                  <div className="text-lg font-semibold">{digimon.stage}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Personality</div>
                  <div className="text-lg font-semibold">{digimon.personality}</div>
                </div>
              </div>

              {digimon.requirements && digimon.requirements.length > 0 && (
                <div className="mt-4">
                  <div className="text-xs text-gray-400 mb-1">Requirements</div>
                  <ul className="list-disc list-inside text-sm">
                    {digimon.requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Evolutions */}
          {evolutionData && (
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <h2 className="text-2xl font-bold mb-4">Digivolutions</h2>
              {evolutionData.digivolutions && evolutionData.digivolutions.length > 0 ? (
                <div className="space-y-3">
                  {evolutionData.digivolutions.map((evo: Evolution, idx: number) => (
                    <Link
                      key={idx}
                      href={`/digimon/${getImageUrl(evo.name)}`}
                      className="flex items-center gap-3 bg-gray-700 rounded-lg p-3 hover:bg-gray-600 transition-colors"
                    >
                      <div className="relative w-16 h-16 flex-shrink-0">
                        <Image
                          src={getDigimonImagePath(evo.name)}
                          alt={evo.name}
                          fill
                          className="object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-blue-400">{evo.name}</div>
                        {evo.requirements && evo.requirements.length > 0 && (
                          <ul className="list-disc list-inside text-xs text-gray-400 mt-1">
                            {evo.requirements.map((req, ridx) => (
                              <li key={ridx}>{req}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-gray-400 text-sm">No digivolutions available</div>
              )}
            </div>
          )}

          {/* De-Digivolutions */}
          {evolutionData && (
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <h2 className="text-2xl font-bold mb-4">De-Digivolutions</h2>
              {evolutionData['de-digivolutions'] && evolutionData['de-digivolutions'].length > 0 ? (
                <div className="space-y-3">
                  {evolutionData['de-digivolutions'].map((devo: Evolution, idx: number) => (
                    <Link
                      key={idx}
                      href={`/digimon/${getImageUrl(devo.name)}`}
                      className="flex items-center gap-3 bg-gray-700 rounded-lg p-3 hover:bg-gray-600 transition-colors"
                    >
                      <div className="relative w-16 h-16 flex-shrink-0">
                        <Image
                          src={getDigimonImagePath(devo.name)}
                          alt={devo.name}
                          fill
                          className="object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-red-400">{devo.name}</div>
                        {devo.requirements && devo.requirements.length > 0 && (
                          <ul className="list-disc list-inside text-xs text-gray-400 mt-1">
                            {devo.requirements.map((req, ridx) => (
                              <li key={ridx}>{req}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-gray-400 text-sm">No de-digivolutions available</div>
              )}
            </div>
          )}
        </div>

        {/* Skills Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Base Skills */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">Base Skills</h2>
            {digimon.baseSkills && digimon.baseSkills.length > 0 ? (
              <div className="space-y-3">
                {digimon.baseSkills.map((skill, idx) => (
                  <Link
                    key={idx}
                    href={`/skills/${getImageUrl(skill.name)}`}
                    className="block bg-gray-700 rounded-lg p-3 hover:bg-gray-600 transition-colors"
                  >
                    <div className="font-semibold text-blue-400 mb-1">{skill.name}</div>
                    <div className="text-xs text-gray-300 mb-2">{skill.description}</div>
                    <div className="flex gap-3 text-xs">
                      <span className="text-gray-400">SP: {skill.spCost}</span>
                      <span className="text-gray-400">Power: {skill.power}</span>
                      <span className="text-gray-400">Acc: {skill.accuracy}%</span>
                      <span className="text-gray-400">Crit: {skill.critRate}%</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-gray-400 text-sm">No base skills</div>
            )}
          </div>

          {/* Attachment Skills */}
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">Attachment Skills</h2>
            {digimon.attachmentSkills && digimon.attachmentSkills.length > 0 ? (
              <div className="space-y-3">
                {digimon.attachmentSkills.map((skill, idx) => (
                  <Link
                    key={idx}
                    href={`/skills/${getImageUrl(skill.name)}`}
                    className="block bg-gray-700 rounded-lg p-3 hover:bg-gray-600 transition-colors"
                  >
                    <div className="font-semibold text-purple-400 mb-1">{skill.name}</div>
                    <div className="text-xs text-gray-300 mb-2">{skill.description}</div>
                    <div className="flex gap-3 text-xs">
                      <span className="text-gray-400">SP: {skill.spCost}</span>
                      <span className="text-gray-400">Power: {skill.power}</span>
                      <span className="text-gray-400">Acc: {skill.accuracy}%</span>
                      <span className="text-gray-400">Crit: {skill.critRate}%</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-gray-400 text-sm">No attachment skills</div>
            )}
          </div>
        </div>

        {/* Resistances */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mt-6">
          <h2 className="text-2xl font-bold mb-4">Type Resistances</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {Object.entries(digimon.resistances).map(([type, value]) => (
              <div key={type} className="bg-gray-700 rounded-lg p-3">
                <div className={`text-xs font-semibold uppercase ${resistanceColors[type]}`}>
                  {type}
                </div>
                <div className={`text-lg font-bold ${getResistanceColor(value)}`}>
                  {value}x
                </div>
                <div className="text-xs text-gray-400">{getResistanceLabel(value)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
