import { useState, useEffect } from 'react';
import Link from 'next/link';
import digimonData from '../../public/data/digimon-data.json';
import { getImageUrl, getDigimonImagePath } from '../../utils/digimon';

interface Digimon {
    number: string;
    name: string;
    image: string;
    type: string;
    stage: string;
    personality: string;
}

export default function DigimonGrid() {
    const [isLoading, setIsLoading] = useState(true);
    const [digimons, setDigimons] = useState<Digimon[]>([]);
    const [displayCount, setDisplayCount] = useState(25);
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [stageFilter, setStageFilter] = useState('');

    useEffect(() => {
        // Simulate data loading
        setDigimons(digimonData as Digimon[]);
        setIsLoading(false);
    }, []);

    const loadMore = () => {
        setDisplayCount(prev => prev + 25);
    };

    const filteredDigimons = digimons.filter(digimon => {
        const matchesSearch = digimon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            digimon.number.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = typeFilter === '' || digimon.type === typeFilter;
        const matchesStage = stageFilter === '' || digimon.stage === stageFilter;
        return matchesSearch && matchesType && matchesStage;
    });

    const uniqueTypes = Array.from(new Set(digimons.map(d => d.type))).sort();
    const uniqueStages = Array.from(new Set(digimons.map(d => d.stage))).sort();


    if (isLoading) {
        return <div>Loading Digimon data...</div>;
    }

    return (
        <div className="w-full">
            <div className="p-5 pt-8 flex gap-4">
                <input
                    type="text"
                    placeholder="Search by name or number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                    <option value="">All Types</option>
                    {uniqueTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                    ))}
                </select>
                <select
                    value={stageFilter}
                    onChange={(e) => setStageFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg bg-gray-800 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                    <option value="">All Stages</option>
                    {uniqueStages.map(stage => (
                        <option key={stage} value={stage}>{stage}</option>
                    ))}
                </select>
            </div>
            <div className="flex flex-wrap gap-6 px-5">
                {filteredDigimons.slice(0, displayCount).map((digimon, index) => (
                    <Link
                        key={digimon.number}
                        href={`/digimon/${getImageUrl(digimon.name)}`}
                        className={`card border-3 border-gray-300 rounded-lg p-2.5 text-center basis-[calc(20%_-_20px)] flex items-center justify-between transition-all duration-300 cursor-pointer hover:scale-110 hover:shadow-[0_0_20px_rgba(255,165,0,0.6)] hover:border-orange-500 ${(index + 1) % 5 === 0 ? 'mr-0' : ''}`}
                    >
                        <div className='img-wrap h-[125px] w-[125px]'>
                            <img
                                src={getDigimonImagePath(digimon.name)}
                                alt={digimon.name}
                                className="w-full h-auto rounded"
                                onError={(e) => {
                                    // Fallback to original image URL if local image not found
                                    (e.target as HTMLImageElement).src = digimon.image;
                                }}
                            />
                        </div>
                        <div className='content-wrap w-[50%]'>
                            <h3 className="my-2.5 mx-0 mt-2.5 mb-1.5">
                                <span className="text-gray-400 text-sm">#{digimon.number}</span>
                                <br />
                                {digimon.name}
                            </h3>
                            <p className="my-1.5 mx-0 text-sm text-gray-600">{digimon.stage}</p>
                            <p className="my-1.5 mx-0 text-sm text-gray-500">{digimon.type}</p>
                        </div>

                    </Link>
                ))}
            </div>
            {displayCount < filteredDigimons.length && (
                <div className="flex justify-center py-5">
                    <button
                        onClick={loadMore}
                        className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        Load More
                    </button>
                </div>
            )}
        </div>
    );
}