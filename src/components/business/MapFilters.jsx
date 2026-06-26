import React, { useState, useMemo } from 'react';
import { Checkbox } from '@carbon/react';
import { ChevronDown, ChevronRight } from '@carbon/icons-react';
import { mockVehicles, mockProperties } from '../../data/businessMockData';
import './MapFilters.scss';

const CATEGORY_DEFS = {
  status: { id: 'status', label: 'Status' },
  vehicleType: { id: 'vehicleType', label: 'Vehicle Type' },
  propertyType: { id: 'propertyType', label: 'Property Type' },
  department: { id: 'department', label: 'Department' },
};

function getCategories(selectedAssetType) {
  const cats = [CATEGORY_DEFS.status];
  if (selectedAssetType !== 'vehicles') cats.push(CATEGORY_DEFS.propertyType);
  if (selectedAssetType !== 'properties') cats.push(CATEGORY_DEFS.vehicleType);
  if (selectedAssetType !== 'properties') cats.push(CATEGORY_DEFS.department);
  return cats;
}

function countBy(arr, key) {
  return arr.reduce((acc, item) => {
    const val = item[key];
    if (val) acc[val] = (acc[val] || 0) + 1;
    return acc;
  }, {});
}

function toSortedOptions(counts) {
  return Object.entries(counts)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, count]) => ({ label, count }));
}

export default function MapFilters({ selectedAssetType, filters, onFiltersChange }) {
  const [activeCategory, setActiveCategory] = useState('status');

  const categories = useMemo(() => getCategories(selectedAssetType), [selectedAssetType]);

  const validActiveCategory = categories.find(c => c.id === activeCategory)
    ? activeCategory
    : categories[0]?.id;

  const options = useMemo(() => {
    const vehicles = selectedAssetType === 'properties' ? [] : mockVehicles;
    const properties = selectedAssetType === 'vehicles' ? [] : mockProperties;
    const all = [...vehicles, ...properties];

    return {
      status: toSortedOptions(countBy(all, 'status')),
      vehicleType: toSortedOptions(countBy(vehicles, 'vehicleType')),
      propertyType: toSortedOptions(countBy(properties, 'propertyType')),
      department: toSortedOptions(countBy(vehicles, 'department')),
    };
  }, [selectedAssetType]);

  const handleCheck = (categoryId, value, checked) => {
    const next = new Set(filters[categoryId]);
    if (checked) next.add(value); else next.delete(value);
    onFiltersChange({ ...filters, [categoryId]: next });
  };

  const handleClearAll = () => {
    onFiltersChange({
      status: new Set(),
      vehicleType: new Set(),
      propertyType: new Set(),
      department: new Set(),
    });
  };

  const hasActiveFilters =
    filters.status.size > 0 ||
    filters.vehicleType.size > 0 ||
    filters.propertyType.size > 0 ||
    filters.department.size > 0;

  const currentOptions = options[validActiveCategory] || [];
  const currentSelected = filters[validActiveCategory] || new Set();

  return (
    <div className="map-filters">
      <div className="filter-categories">
        <div className="filter-header">FILTER BY</div>
        {categories.map(cat => {
          const isActive = validActiveCategory === cat.id;
          return (
            <button
              key={cat.id}
              className={`filter-category-btn${isActive ? ' filter-category-btn--active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <span className="filter-category-label">{cat.label}</span>
              {isActive ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
            </button>
          );
        })}
      </div>

      <div className="filter-options">
        <div className="filter-options-header">
          {categories.find(c => c.id === validActiveCategory)?.label}
        </div>
        {currentOptions.map(({ label, count }) => (
          <div key={label} className="filter-option-row">
            <Checkbox
              id={`filter-${validActiveCategory}-${label.replace(/\s+/g, '-').toLowerCase()}`}
              labelText={label}
              checked={currentSelected.has(label)}
              onChange={(_, { checked }) => handleCheck(validActiveCategory, label, checked)}
            />
            <span className="filter-option-count">({count})</span>
          </div>
        ))}
      </div>

      <div className="filter-clear-col">
        <button
          className={`filter-clear-btn${hasActiveFilters ? ' filter-clear-btn--active' : ''}`}
          onClick={handleClearAll}
          disabled={!hasActiveFilters}
        >
          Clear All
        </button>
      </div>
    </div>
  );
}
