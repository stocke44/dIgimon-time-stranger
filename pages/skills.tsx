import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Geist, Geist_Mono } from 'next/font/google';
import digimonData from '../public/data/digimon-data.json';
import skillsData from '../public/data/skills.json';
import { getImageUrl, getSkillIconPath } from '../utils/digimon';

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

interface DigimonWithSkill {
  digimonName: string;
  skillType: 'base' | 'attachment';
}

export default function Skills() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [displayCount, setDisplayCount] = useState(15);
  const [damageTypeFilter, setDamageTypeFilter] = useState('');
  const [elementFilter, setElementFilter] = useState('');

  // Extract all unique skills from all digimon
  const allSkills = useMemo(() => {
    const skillsMap = new Map<string, { skill: Skill; digimon: DigimonWithSkill[] }>();

    digimonData.forEach((digimon) => {
      // Process base skills
      if (digimon.baseSkills) {
        digimon.baseSkills.forEach((skill: Skill) => {
          if (!skillsMap.has(skill.name)) {
            skillsMap.set(skill.name, {
              skill: skill,
              digimon: [],
            });
          }
          skillsMap.get(skill.name)!.digimon.push({
            digimonName: digimon.name,
            skillType: 'base',
          });
        });
      }

      // Process attachment skills
      if (digimon.attachmentSkills) {
        digimon.attachmentSkills.forEach((skill: Skill) => {
          if (!skillsMap.has(skill.name)) {
            skillsMap.set(skill.name, {
              skill: skill,
              digimon: [],
            });
          }
          skillsMap.get(skill.name)!.digimon.push({
            digimonName: digimon.name,
            skillType: 'attachment',
          });
        });
      }
    });

    return Array.from(skillsMap.entries()).map(([name, data]) => {
      // Find matching metadata from skills.json
      const metadata = skillsData.find((s) => s.name === name);
      return {
        name,
        ...data,
        metadata,
      };
    });
  }, []);

  // Get unique damage types and elements
  const uniqueDamageTypes = useMemo(() => {
    const types = new Set<string>();
    allSkills.forEach(skill => {
      if (skill.metadata?.damageType) {
        types.add(skill.metadata.damageType);
      }
    });
    return Array.from(types).sort();
  }, [allSkills]);

  const uniqueElements = useMemo(() => {
    const elements = new Set<string>();
    allSkills.forEach(skill => {
      if (skill.metadata?.imageName) {
        // Extract element from imageName (e.g., "fire-icon.png" -> "Fire")
        const element = skill.metadata.imageName.replace('-icon.png', '').replace('-', ' ');
        if (element && element !== 'null' && element !== 'unknown') {
          elements.add(element.charAt(0).toUpperCase() + element.slice(1));
        }
      }
    });
    return Array.from(elements).sort();
  }, [allSkills]);

  // Filter skills based on search term and filters
  const filteredSkills = useMemo(() => {
    return allSkills.filter((s) => {
      const matchesSearch = !searchTerm || s.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDamageType = !damageTypeFilter || s.metadata?.damageType === damageTypeFilter;
      const matchesElement = !elementFilter || (
        s.metadata?.imageName &&
        s.metadata.imageName.toLowerCase().includes(elementFilter.toLowerCase())
      );
      return matchesSearch && matchesDamageType && matchesElement;
    });
  }, [searchTerm, damageTypeFilter, elementFilter, allSkills]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setShowSuggestions(value.length > 0);
  };

  const handleSelectSkill = (skillName: string) => {
    setSearchTerm(skillName);
    setShowSuggestions(false);
  };

  const loadMore = () => {
    setDisplayCount(prev => prev + 15);
  };

  return (
    <div
      className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen bg-gray-900 text-white`}
    >
      <div className="container mx-auto p-8">
        <h1 className="text-4xl font-bold mb-4">Digimon Skills</h1>

        <p className="mb-8 text-gray-300">
          Browse and search through all available Digimon skills. Click on any skill to see detailed information and which Digimon can learn it.
        </p>

        {/* Search and Filters */}
        <div className="mb-8 flex gap-4 flex-wrap">
          <div className="relative flex-1 min-w-[250px]">
            <label className="block mb-2 font-semibold">Search Skills</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => searchTerm && setShowSuggestions(true)}
              placeholder="Search for a skill..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-800 text-white"
            />
            {showSuggestions && filteredSkills.length > 0 && (
              <ul className="absolute z-10 w-full bg-gray-800 border border-gray-600 rounded-lg mt-1 max-h-60 overflow-y-auto shadow-lg">
                {filteredSkills.slice(0, 20).map((skillData) => (
                  <li
                    key={skillData.name}
                    onClick={() => handleSelectSkill(skillData.name)}
                    className="px-4 py-2 text-white hover:bg-gray-700 cursor-pointer"
                  >
                    {skillData.name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="min-w-[200px]">
            <label className="block mb-2 font-semibold">Damage Type</label>
            <select
              value={damageTypeFilter}
              onChange={(e) => setDamageTypeFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-800 text-white cursor-pointer"
            >
              <option value="">All Types</option>
              {uniqueDamageTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[200px]">
            <label className="block mb-2 font-semibold">Element</label>
            <select
              value={elementFilter}
              onChange={(e) => setElementFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-800 text-white cursor-pointer"
            >
              <option value="">All Elements</option>
              {uniqueElements.map((element) => (
                <option key={element} value={element.toLowerCase()}>
                  {element}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Skills List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSkills.slice(0, displayCount).map((skillData) => (
            <Link
              key={skillData.name}
              href={`/skills/${getImageUrl(skillData.name)}`}
              className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-blue-500 transition-colors cursor-pointer"
            >
              <div className="flex items-start gap-3">
                {skillData.metadata?.imageName && (
                  <div className="relative w-12 h-12 flex-shrink-0">
                    <Image
                      src={getSkillIconPath(skillData.metadata.imageName)}
                      alt={skillData.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-1 text-blue-400">
                    {skillData.name}
                  </h3>
                  {skillData.metadata?.damageType && (
                    <div className="text-xs text-yellow-400 mb-2">
                      {skillData.metadata.damageType}
                    </div>
                  )}
                  <div className="text-xs text-gray-500">
                    {skillData.digimon.length} Digimon can learn this skill
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Load More Button */}
        {displayCount < filteredSkills.length && (
          <div className="flex justify-center mt-6">
            <button
              onClick={loadMore}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Load More ({Math.min(15, filteredSkills.length - displayCount)} more)
            </button>
          </div>
        )}

        {filteredSkills.length === 0 && searchTerm && (
          <div className="text-center text-gray-400 mt-8">
            No skills found matching &quot;{searchTerm}&quot;
          </div>
        )}

        {!searchTerm && (
          <div className="mt-6 text-center text-gray-400">
            Total Skills: {allSkills.length}
          </div>
        )}
      </div>
    </div>
  );
}
