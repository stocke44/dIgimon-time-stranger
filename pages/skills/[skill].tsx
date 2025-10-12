import { useRouter } from 'next/router';
import { useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Geist, Geist_Mono } from 'next/font/google';
import digimonData from '../../public/data/digimon-data.json';
import skillsData from '../../public/data/skills.json';
import { getImageUrl, getDigimonImagePath, getSkillIconPath } from '../../utils/digimon';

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
  name: string;
  type: string;
  stage: string;
  skillType: 'base' | 'attachment';
}

export default function SkillDetail() {
  const router = useRouter();
  const { skill: skillSlug } = router.query;

  const skillData = useMemo(() => {
    if (!skillSlug || typeof skillSlug !== 'string') return null;

    let foundSkill: Skill | null = null;
    const digimonList: DigimonWithSkill[] = [];

    // Search through all digimon for this skill
    digimonData.forEach((digimon) => {
      // Check base skills
      if (digimon.baseSkills) {
        const baseSkill = digimon.baseSkills.find(
          (s: Skill) => getImageUrl(s.name) === skillSlug
        );
        if (baseSkill) {
          if (!foundSkill) foundSkill = baseSkill;
          digimonList.push({
            name: digimon.name,
            type: digimon.type,
            stage: digimon.stage,
            skillType: 'base',
          });
        }
      }

      // Check attachment skills
      if (digimon.attachmentSkills) {
        const attachSkill = digimon.attachmentSkills.find(
          (s: Skill) => getImageUrl(s.name) === skillSlug
        );
        if (attachSkill) {
          if (!foundSkill) foundSkill = attachSkill;
          digimonList.push({
            name: digimon.name,
            type: digimon.type,
            stage: digimon.stage,
            skillType: 'attachment',
          });
        }
      }
    });

    if (!foundSkill) return null;

    // Find matching skill metadata from skills.json
    const skillMetadata = skillsData.find(
      (s) => s.name === foundSkill?.name
    );

    return {
      skill: foundSkill,
      digimon: digimonList,
      metadata: skillMetadata,
    };
  }, [skillSlug]);

  if (!skillData) {
    return (
      <div
        className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen bg-gray-900 text-white`}
      >
        <div className="container mx-auto p-8">
          <Link href="/skills" className="text-blue-400 hover:underline mb-4 inline-block">
            ← Back to Skills
          </Link>
          <div className="text-center text-gray-400 mt-8">
            {skillSlug ? 'Skill not found' : 'Loading...'}
          </div>
        </div>
      </div>
    );
  }

  const skill: Skill = skillData.skill;
  const digimon: DigimonWithSkill[] = skillData.digimon;
  const metadata = skillData.metadata;

  return (
    <div
      className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen bg-gray-900 text-white`}
    >
      <div className="container mx-auto p-8">
        <Link href="/skills" className="text-blue-400 hover:underline mb-4 inline-block">
          ← Back to Skills
        </Link>

        {/* Skill Information */}
        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 mb-8">
          <div className="flex items-center gap-4 mb-4">
            {metadata?.imageName && (
              <div className="relative w-16 h-16 flex-shrink-0">
                <Image
                  src={getSkillIconPath(metadata.imageName)}
                  alt={skill.name}
                  fill
                  className="object-contain"
                />
              </div>
            )}
            <div>
              <h1 className="text-4xl font-bold text-blue-400">{skill.name}</h1>
              {metadata?.damageType && (
                <div className="text-sm text-gray-400 mt-1">
                  Type: <span className="text-yellow-400">{metadata.damageType}</span>
                </div>
              )}
            </div>
          </div>

          <div className="text-lg text-gray-300 mb-6">{skill.description}</div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-700 rounded-lg p-4">
              <div className="text-xs text-gray-400 mb-1">SP Cost</div>
              <div className="text-2xl font-bold text-blue-400">{skill.spCost}</div>
            </div>

            <div className="bg-gray-700 rounded-lg p-4">
              <div className="text-xs text-gray-400 mb-1">Power</div>
              <div className="text-2xl font-bold text-red-400">{skill.power}</div>
            </div>

            <div className="bg-gray-700 rounded-lg p-4">
              <div className="text-xs text-gray-400 mb-1">Accuracy</div>
              <div className="text-2xl font-bold text-green-400">{skill.accuracy}</div>
            </div>

            <div className="bg-gray-700 rounded-lg p-4">
              <div className="text-xs text-gray-400 mb-1">Crit Rate</div>
              <div className="text-2xl font-bold text-yellow-400">{skill.critRate}</div>
            </div>
          </div>
        </div>

        {/* Digimon List */}
        <div>
          <h2 className="text-2xl font-bold mb-4">
            Digimon with this Skill ({digimon.length})
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {digimon.map((d) => (
              <Link
                key={d.name}
                href={`/digimon/${getImageUrl(d.name)}`}
                className="bg-gray-800 rounded-lg p-3 border border-gray-700 hover:border-blue-500 transition-colors cursor-pointer"
              >
                <div className="relative w-20 h-20 mb-2 mx-auto">
                  <Image
                    src={getDigimonImagePath(d.name)}
                    alt={d.name}
                    fill
                    className="object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
                <h3 className="text-sm font-semibold text-center mb-1">{d.name}</h3>
                <div className="text-xs text-gray-400 text-center">{d.stage}</div>
                <div className="text-xs text-gray-500 text-center mt-1">
                  {d.skillType === 'base' ? 'Base Skill' : 'Attachment'}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
