import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Car, Search } from 'lucide-react';
import { getVehicles } from '../lib/catalog';

const range = (from, to) => {
  const years = [];
  for (let y = from; y >= to; y--) years.push(y);
  return years;
};

export default function VehicleSelector({ variant = 'hero' }) {
  const [vehicles, setVehicles] = useState([]);
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getVehicles()
      .then(setVehicles)
      .catch(() => {});
  }, []);

  const models = useMemo(() => vehicles.find((v) => v.make === make)?.models ?? [], [vehicles, make]);
  const activeModel = models.find((m) => m.model === model);
  const years = activeModel ? range(activeModel.yearTo, activeModel.yearFrom) : [];

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (make && model) params.set('vehicle', `${make}|${model}`);
    if (year) params.set('year', year);
    navigate(`/shop${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <form className="vehicle-search" onSubmit={submit}>
      <div className="vehicle-search-label">
        <Car size={14} />
        قطعات مناسب خودروی خود را پیدا کنید:
      </div>
      <div className="vehicle-search-row">
        <div className="vs-field">
          <select
            className="vs-select"
            value={make}
            onChange={(e) => {
              setMake(e.target.value);
              setModel('');
              setYear('');
            }}
            aria-label="انتخاب برند خودرو"
          >
            <option value="">انتخاب برند</option>
            {vehicles.map((v) => (
              <option key={v.make} value={v.make}>
                {v.make}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </div>
        <div className="vs-field">
          <select
            className="vs-select"
            value={model}
            onChange={(e) => {
              setModel(e.target.value);
              setYear('');
            }}
            disabled={!make}
            aria-label="انتخاب مدل خودرو"
          >
            <option value="">انتخاب مدل</option>
            {models.map((m) => (
              <option key={m.model} value={m.model}>
                {m.model}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </div>
        <div className="vs-field">
          <select
            className="vs-select"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            disabled={!model}
            aria-label="انتخاب سال ساخت"
          >
            <option value="">انتخاب سال</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </div>
        <button type="submit" className="btn btn--primary">
          <Search size={16} />
          {variant === 'hero' ? 'جستجوی قطعات' : 'فیلتر'}
        </button>
      </div>
    </form>
  );
}
