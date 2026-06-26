import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Column,
  Tile,
  Heading,
  RadioButtonGroup,
  RadioButton,
} from '@carbon/react';
import MapView from '../../components/business/MapView';
import MapFilters from '../../components/business/MapFilters';
import { mockProperties, mockVehicles } from '../../data/businessMockData';
import { formatCurrency } from '../../utils/businessHelpers';
import './MapPage.scss';

const EMPTY_FILTERS = {
  status: new Set(),
  vehicleType: new Set(),
  propertyType: new Set(),
  department: new Set(),
};

/**
 * MapPage - Interactive map showing properties and fleet vehicles
 * Features: cascading filters, asset type switching, summary stats, clickable markers
 */
export default function MapPage() {
  const navigate = useNavigate();

  const [selectedAssetType, setSelectedAssetType] = useState('all');
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  // Apply filters to vehicles
  const filteredVehicles = useMemo(() => {
    if (selectedAssetType === 'properties') return [];
    return mockVehicles.filter(v => {
      if (filters.status.size > 0 && !filters.status.has(v.status)) return false;
      if (filters.vehicleType.size > 0 && !filters.vehicleType.has(v.vehicleType)) return false;
      if (filters.department.size > 0 && !filters.department.has(v.department)) return false;
      return true;
    });
  }, [filters, selectedAssetType]);

  // Apply filters to properties
  const filteredProperties = useMemo(() => {
    if (selectedAssetType === 'vehicles') return [];
    return mockProperties.filter(p => {
      if (filters.status.size > 0 && !filters.status.has(p.status)) return false;
      if (filters.propertyType.size > 0 && !filters.propertyType.has(p.propertyType)) return false;
      return true;
    });
  }, [filters, selectedAssetType]);

  // Calculate summary stats from filtered data
  const stats = useMemo(() => ({
    total: filteredProperties.length + filteredVehicles.length,
    active:
      filteredProperties.filter(p => p.status === 'Active').length +
      filteredVehicles.filter(v => v.status === 'Active').length,
    monthlyPremium:
      filteredProperties.reduce((sum, p) => sum + p.monthlyPremium, 0) +
      filteredVehicles.reduce((sum, v) => sum + v.monthlyPremium, 0),
    openClaims:
      filteredProperties.reduce((sum, p) => sum + p.openClaims, 0) +
      filteredVehicles.reduce((sum, v) => sum + v.openClaims, 0),
  }), [filteredProperties, filteredVehicles]);

  const handleAssetTypeChange = (value) => {
    setSelectedAssetType(value);
    // Clear type-specific filters when switching asset type
    setFilters(prev => ({
      ...prev,
      vehicleType: new Set(),
      propertyType: new Set(),
      department: new Set(),
    }));
  };

  return (
    <Grid fullWidth className="map-page">
      {/* Page Header */}
      <Column lg={16} md={8} sm={4}>
        <div className="page-header">
          <div className="header-content">
            <Heading className="page-title">Map View</Heading>
            <p className="page-description">
              Interactive map showing your properties and fleet vehicles
            </p>
          </div>
        </div>
      </Column>

      {/* Map and Sidebar */}
      <Column lg={11} md={8} sm={4} className="map-column">
        <Tile className="map-tile">
          <MapView
            properties={filteredProperties}
            vehicles={filteredVehicles}
            selectedAssetType={selectedAssetType}
          />
        </Tile>
      </Column>

      <Column lg={5} md={8} sm={4} className="sidebar-column">
        {/* Asset Type Selection */}
        <div className="asset-type-selection">
          <RadioButtonGroup
            name="asset-type"
            valueSelected={selectedAssetType}
            onChange={handleAssetTypeChange}
            orientation="vertical"
            legendText="Asset Type"
          >
            <RadioButton id="asset-all" labelText="All Assets" value="all" />
            <RadioButton id="asset-properties" labelText="Properties" value="properties" />
            <RadioButton id="asset-vehicles" labelText="Vehicles" value="vehicles" />
          </RadioButtonGroup>
        </div>

        {/* Cascading Filters */}
        <MapFilters
          selectedAssetType={selectedAssetType}
          filters={filters}
          onFiltersChange={setFilters}
        />

        {/* Summary Stats */}
        <Tile className="stats-tile">
          <Heading className="tile-heading">Summary</Heading>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Total Assets</span>
              <span className="stat-value">{stats.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Active</span>
              <span className="stat-value stat-active">{stats.active}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Monthly Premium</span>
              <span className="stat-value stat-premium">{formatCurrency(stats.monthlyPremium)}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Open Claims</span>
              <span className="stat-value stat-claims">{stats.openClaims}</span>
            </div>
          </div>
        </Tile>

        {/* Legend */}
        <Tile className="legend-tile">
          <Heading className="tile-heading">Legend</Heading>
          <div className="legend-items">
            <div className="legend-item">
              <div className="legend-marker property-legend"></div>
              <span className="legend-label">Properties</span>
            </div>
            <div className="legend-item">
              <div className="legend-marker vehicle-legend"></div>
              <span className="legend-label">Vehicles</span>
            </div>
          </div>
        </Tile>
      </Column>
    </Grid>
  );
}
