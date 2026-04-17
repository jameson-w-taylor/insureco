import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Column,
  Form,
  Stack,
  TextInput,
  Select,
  SelectItem,
  NumberInput,
  Checkbox,
  CheckboxGroup,
  RadioButtonGroup,
  RadioButton,
  Button,
  Tile,
  TileGroup,
  RadioTile,
  Heading,
} from '@carbon/react';
import {
  ArrowRight,
  ArrowLeft,
  Checkmark,
  Car,
  Home,
  Events,
} from '@carbon/icons-react';
import StepBreadcrumb from '../components/StepBreadcrumb';
import './SignUpPage.scss';

// ============================================================
// Constants
// ============================================================

const US_STATES = [
  'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut',
  'Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa',
  'Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan',
  'Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada',
  'New Hampshire','New Jersey','New Mexico','New York','North Carolina',
  'North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island',
  'South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont',
  'Virginia','Washington','West Virginia','Wisconsin','Wyoming',
];

const COVERAGE_LEVELS = [
  { value: 'basic', label: 'Basic', description: 'Essential coverage at the lowest cost' },
  { value: 'standard', label: 'Standard', description: 'Balanced protection for most needs' },
  { value: 'premium', label: 'Premium', description: 'Comprehensive coverage for maximum peace of mind' },
];

const DEDUCTIBLE_OPTIONS = [
  { value: '250', label: '$250' },
  { value: '500', label: '$500' },
  { value: '1000', label: '$1,000' },
  { value: '2500', label: '$2,500' },
];

const ADDITIONAL_COVERAGE_OPTIONS = [
  { value: 'roadside', label: 'Roadside Assistance', description: 'Towing, battery jump, flat tire help' },
  { value: 'rental', label: 'Rental Car Coverage', description: 'Covers rental costs while your car is repaired' },
  { value: 'gap', label: 'GAP Coverage', description: 'Covers the difference between car value and loan balance' },
  { value: 'flood', label: 'Flood Protection', description: 'Additional coverage for flood damage' },
];

const CAR_YEARS = Array.from({ length: 2025 - 1990 + 1 }, (_, i) => (2025 - i).toString());
const HOME_YEARS = Array.from({ length: 2025 - 1800 + 1 }, (_, i) => (2025 - i).toString());

const HOME_TYPES = ['Single Family', 'Condo', 'Townhouse', 'Mobile Home', 'Multi-Family'];

// ============================================================
// Step Definitions
// ============================================================

const BASE_STEPS = [
  { key: 'personal', label: 'Personal Info' },
  { key: 'address', label: 'Address' },
  { key: 'insurance-type', label: 'Insurance Type' },
];

const CAR_STEP = { key: 'car-details', label: 'Car Details' };
const HOME_STEP = { key: 'home-details', label: 'Home Details' };

const FINAL_STEPS = [
  { key: 'coverage', label: 'Coverage' },
  { key: 'review', label: 'Review' },
];

// ============================================================
// Initial Form State
// ============================================================

const INITIAL_FORM = {
  firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '',
  streetAddress: '', city: '', state: '', zipCode: '',
  insuranceType: '',
  carMake: '', carModel: '', carYear: '', carVin: '',
  homeType: '', homeYear: '', homeSquareFeet: '', homeValue: '',
  coverageLevel: '', deductible: '', additionalCoverage: [],
};

// ============================================================
// Validation
// ============================================================

function validateStep(stepKey, formData) {
  switch (stepKey) {
    case 'personal':
      return !!(formData.firstName && formData.lastName && formData.email && formData.phone);
    case 'address':
      return !!(formData.streetAddress && formData.city && formData.state && formData.zipCode);
    case 'insurance-type':
      return !!formData.insuranceType;
    case 'car-details':
      return !!(formData.carMake && formData.carModel && formData.carYear);
    case 'home-details':
      return !!(formData.homeType && formData.homeYear && formData.homeSquareFeet);
    case 'coverage':
      return !!(formData.coverageLevel && formData.deductible);
    case 'review':
      return true;
    default:
      return false;
  }
}

// ============================================================
// Step Components
// ============================================================

function PersonalInfoStep({ formData, onChange }) {
  return (
    <div className="signup-step">
      <div className="signup-step__header">
        <Heading className="signup-step__title">Personal Information</Heading>
        <p className="signup-step__description">Tell us a little about yourself to get started.</p>
      </div>
      <Form>
        <Stack gap={6}>
          <div className="signup-field-row">
            <TextInput
              id="firstName"
              labelText="First Name"
              placeholder="Jane"
              value={formData.firstName}
              onChange={(e) => onChange('firstName', e.target.value)}
              required
            />
            <TextInput
              id="lastName"
              labelText="Last Name"
              placeholder="Smith"
              value={formData.lastName}
              onChange={(e) => onChange('lastName', e.target.value)}
              required
            />
          </div>
          <TextInput
            id="email"
            labelText="Email Address"
            type="email"
            placeholder="jane.smith@example.com"
            value={formData.email}
            onChange={(e) => onChange('email', e.target.value)}
            required
          />
          <TextInput
            id="phone"
            labelText="Phone Number"
            type="tel"
            placeholder="(555) 123-4567"
            value={formData.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            required
          />
          <TextInput
            id="dateOfBirth"
            labelText="Date of Birth"
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => onChange('dateOfBirth', e.target.value)}
          />
        </Stack>
      </Form>
    </div>
  );
}

function AddressStep({ formData, onChange }) {
  return (
    <div className="signup-step">
      <div className="signup-step__header">
        <Heading className="signup-step__title">Your Address</Heading>
        <p className="signup-step__description">Where is your primary residence?</p>
      </div>
      <Form>
        <Stack gap={6}>
          <TextInput
            id="streetAddress"
            labelText="Street Address"
            placeholder="123 Main Street"
            value={formData.streetAddress}
            onChange={(e) => onChange('streetAddress', e.target.value)}
            required
          />
          <TextInput
            id="city"
            labelText="City"
            placeholder="Springfield"
            value={formData.city}
            onChange={(e) => onChange('city', e.target.value)}
            required
          />
          <div className="signup-field-row">
            <Select
              id="state"
              labelText="State"
              value={formData.state}
              onChange={(e) => onChange('state', e.target.value)}
              required
            >
              <SelectItem value="" text="Select a state" />
              {US_STATES.map((s) => (
                <SelectItem key={s} value={s} text={s} />
              ))}
            </Select>
            <TextInput
              id="zipCode"
              labelText="ZIP Code"
              placeholder="62701"
              value={formData.zipCode}
              onChange={(e) => onChange('zipCode', e.target.value)}
              required
            />
          </div>
        </Stack>
      </Form>
    </div>
  );
}

function InsuranceTypeStep({ formData, onChange }) {
  return (
    <div className="signup-step">
      <div className="signup-step__header">
        <Heading className="signup-step__title">What would you like to insure?</Heading>
        <p className="signup-step__description">Choose the type of coverage that fits your needs.</p>
      </div>
      <TileGroup
        name="insuranceType"
        valueSelected={formData.insuranceType}
        onChange={(value) => onChange('insuranceType', value)}
        className="insurance-tile-group"
      >
        <RadioTile id="car-insurance" value="car" className="insurance-tile">
          <div className="insurance-tile__content">
            <div className="insurance-tile__icon">
              <Car size={32} />
            </div>
            <div className="insurance-tile__text">
              <span className="insurance-tile__name">Car Insurance</span>
              <span className="insurance-tile__desc">Protect your vehicle with comprehensive coverage</span>
            </div>
          </div>
        </RadioTile>
        <RadioTile id="home-insurance" value="home" className="insurance-tile">
          <div className="insurance-tile__content">
            <div className="insurance-tile__icon">
              <Home size={32} />
            </div>
            <div className="insurance-tile__text">
              <span className="insurance-tile__name">Home Insurance</span>
              <span className="insurance-tile__desc">Secure your property and belongings</span>
            </div>
          </div>
        </RadioTile>
        <RadioTile id="both-insurance" value="both" className="insurance-tile">
          <div className="insurance-tile__content">
            <div className="insurance-tile__icon insurance-tile__icon--both">
              <Car size={28} />
              <Home size={28} />
            </div>
            <div className="insurance-tile__text">
              <span className="insurance-tile__name">Car &amp; Home Bundle</span>
              <span className="insurance-tile__desc">Bundle and save with combined coverage</span>
            </div>
          </div>
        </RadioTile>
      </TileGroup>
    </div>
  );
}

function CarDetailsStep({ formData, onChange }) {
  return (
    <div className="signup-step">
      <div className="signup-step__header">
        <Heading className="signup-step__title">Car Details</Heading>
        <p className="signup-step__description">Tell us about your car.</p>
      </div>
      <Form>
        <Stack gap={6}>
          <div className="signup-field-row">
            <TextInput
              id="carMake"
              labelText="Make"
              placeholder="e.g. Toyota, Ford"
              value={formData.carMake}
              onChange={(e) => onChange('carMake', e.target.value)}
              required
            />
            <TextInput
              id="carModel"
              labelText="Model"
              placeholder="e.g. Corolla, Bronco"
              value={formData.carModel}
              onChange={(e) => onChange('carModel', e.target.value)}
              required
            />
          </div>
          <Select
            id="carYear"
            labelText="Year"
            value={formData.carYear}
            onChange={(e) => onChange('carYear', e.target.value)}
            required
          >
            <SelectItem value="" text="" />
            {CAR_YEARS.map((y) => (
              <SelectItem key={y} value={y} text={y} />
            ))}
          </Select>
          <TextInput
            id="carVin"
            labelText="VIN (optional)"
            placeholder=""
            helperText="17 digits"
            value={formData.carVin}
            onChange={(e) => onChange('carVin', e.target.value)}
          />
        </Stack>
      </Form>
    </div>
  );
}

function HomeDetailsStep({ formData, onChange }) {
  return (
    <div className="signup-step">
      <div className="signup-step__header">
        <Heading className="signup-step__title">Home Details</Heading>
        <p className="signup-step__description">Tell us about your home.</p>
      </div>
      <Form>
        <Stack gap={6}>
          <Select
            id="homeType"
            labelText="Home Type"
            value={formData.homeType}
            onChange={(e) => onChange('homeType', e.target.value)}
            required
          >
            <SelectItem value="" text="" />
            {HOME_TYPES.map((t) => (
              <SelectItem key={t} value={t} text={t} />
            ))}
          </Select>
          <Select
            id="homeYear"
            labelText="Year Built"
            value={formData.homeYear}
            onChange={(e) => onChange('homeYear', e.target.value)}
            required
          >
            <SelectItem value="" text="" />
            {HOME_YEARS.map((y) => (
              <SelectItem key={y} value={y} text={y} />
            ))}
          </Select>
          <NumberInput
            id="homeSquareFeet"
            label="Square Feet"
            helperText="We'll confirm this more accurately later"
            min={100}
            max={100000}
            value={formData.homeSquareFeet || ''}
            onChange={(e, { value }) => onChange('homeSquareFeet', value)}
            required
          />
          <NumberInput
            id="homeValue"
            label="Estimated Home Value"
            helperText="We'll confirm this more accurately later"
            min={10000}
            max={100000000}
            value={formData.homeValue || ''}
            onChange={(e, { value }) => onChange('homeValue', value)}
          />
        </Stack>
      </Form>
    </div>
  );
}

function CoverageStep({ formData, onChange }) {
  const handleAdditionalChange = (value, checked) => {
    const current = formData.additionalCoverage || [];
    if (checked) {
      onChange('additionalCoverage', [...current, value]);
    } else {
      onChange('additionalCoverage', current.filter((v) => v !== value));
    }
  };

  const showCarOptions = formData.insuranceType === 'car' || formData.insuranceType === 'both';
  const visibleAdditional = ADDITIONAL_COVERAGE_OPTIONS.filter((opt) => {
    if (!showCarOptions && (opt.value === 'roadside' || opt.value === 'rental' || opt.value === 'gap')) return false;
    return true;
  });

  return (
    <div className="signup-step">
      <div className="signup-step__header">
        <Heading className="signup-step__title">Coverage Preferences</Heading>
        <p className="signup-step__description">Choose your coverage level and deductible.</p>
      </div>
      <Form>
        <Stack gap={7}>
          {/* Coverage Level */}
          <div className="coverage-level-group">
            <p className="coverage-level-group__label">Coverage Level</p>
            <div className="coverage-tile-row">
              {COVERAGE_LEVELS.map((level) => (
                <button
                  key={level.value}
                  type="button"
                  className={`coverage-tile ${formData.coverageLevel === level.value ? 'coverage-tile--selected' : ''}`}
                  onClick={() => onChange('coverageLevel', level.value)}
                >
                  <span className="coverage-tile__name">{level.label}</span>
                  <span className="coverage-tile__desc">{level.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Deductible */}
          <RadioButtonGroup
            name="deductible"
            legendText="Deductible"
            valueSelected={formData.deductible}
            onChange={(value) => onChange('deductible', value)}
            orientation="horizontal"
            className="deductible-group"
          >
            {DEDUCTIBLE_OPTIONS.map((opt) => (
              <RadioButton key={opt.value} value={opt.value} labelText={opt.label} id={`deductible-${opt.value}`} />
            ))}
          </RadioButtonGroup>

          {/* Additional Coverage */}
          {visibleAdditional.length > 0 && (
            <CheckboxGroup legendText="Additional Coverage (Optional)">
              {visibleAdditional.map((opt) => (
                <div key={opt.value} className="additional-coverage-item">
                  <Checkbox
                    id={`coverage-${opt.value}`}
                    labelText={opt.label}
                    checked={(formData.additionalCoverage || []).includes(opt.value)}
                    onChange={(e, { checked }) => handleAdditionalChange(opt.value, checked)}
                  />
                  <p className="additional-coverage-item__desc">{opt.description}</p>
                </div>
              ))}
            </CheckboxGroup>
          )}
        </Stack>
      </Form>
    </div>
  );
}

function ReviewStep({ formData, steps, onEditStep }) {
  const showCar = formData.insuranceType === 'car' || formData.insuranceType === 'both';
  const showHome = formData.insuranceType === 'home' || formData.insuranceType === 'both';

  const insuranceLabels = { car: 'Car Insurance', home: 'Home Insurance', both: 'Car & Home Bundle' };

  const coverageLevelLabel = COVERAGE_LEVELS.find((l) => l.value === formData.coverageLevel)?.label || '-';
  const deductibleLabel = DEDUCTIBLE_OPTIONS.find((d) => d.value === formData.deductible)?.label || '-';
  const additionalLabels = (formData.additionalCoverage || [])
    .map((v) => ADDITIONAL_COVERAGE_OPTIONS.find((o) => o.value === v)?.label)
    .filter(Boolean);

  const Section = ({ title, stepKey, children }) => (
    <Tile className="review-section">
      <div className="review-section__header">
        <h4 className="review-section__title">{title}</h4>
        <button
          type="button"
          className="review-section__edit"
          onClick={() => onEditStep(stepKey)}
        >
          Edit
        </button>
      </div>
      <div className="review-section__body">{children}</div>
    </Tile>
  );

  const Field = ({ label, value }) => (
    <div className="review-field">
      <span className="review-field__label">{label}</span>
      <span className="review-field__value">{value || '-'}</span>
    </div>
  );

  return (
    <div className="signup-step">
      <div className="signup-step__header">
        <Heading className="signup-step__title">Review &amp; Confirm</Heading>
        <p className="signup-step__description">Please review your information before submitting.</p>
      </div>
      <Stack gap={5}>
        <Section title="Personal Information" stepKey="personal">
          <div className="review-fields-grid">
            <Field label="First Name" value={formData.firstName} />
            <Field label="Last Name" value={formData.lastName} />
            <Field label="Email" value={formData.email} />
            <Field label="Phone" value={formData.phone} />
            {formData.dateOfBirth && <Field label="Date of Birth" value={formData.dateOfBirth} />}
          </div>
        </Section>

        <Section title="Address" stepKey="address">
          <div className="review-fields-grid">
            <Field label="Street" value={formData.streetAddress} />
            <Field label="City" value={formData.city} />
            <Field label="State" value={formData.state} />
            <Field label="ZIP Code" value={formData.zipCode} />
          </div>
        </Section>

        <Section title="Insurance Type" stepKey="insurance-type">
          <Field label="Coverage Type" value={insuranceLabels[formData.insuranceType]} />
        </Section>

        {showCar && (
          <Section title="Car Details" stepKey="car-details">
            <div className="review-fields-grid">
              <Field label="Make" value={formData.carMake} />
              <Field label="Model" value={formData.carModel} />
              <Field label="Year" value={formData.carYear} />
              {formData.carVin && <Field label="VIN" value={formData.carVin} />}
            </div>
          </Section>
        )}

        {showHome && (
          <Section title="Home Details" stepKey="home-details">
            <div className="review-fields-grid">
              <Field label="Home Type" value={formData.homeType} />
              <Field label="Year Built" value={formData.homeYear} />
              <Field label="Square Feet" value={formData.homeSquareFeet} />
              {formData.homeValue && <Field label="Est. Home Value" value={`$${Number(formData.homeValue).toLocaleString()}`} />}
            </div>
          </Section>
        )}

        <Section title="Coverage" stepKey="coverage">
          <div className="review-fields-grid">
            <Field label="Coverage Level" value={coverageLevelLabel} />
            <Field label="Deductible" value={deductibleLabel} />
            {additionalLabels.length > 0 && (
              <Field label="Additional Coverage" value={additionalLabels.join(', ')} />
            )}
          </div>
        </Section>
      </Stack>
    </div>
  );
}

// ============================================================
// Main SignUpPage Component
// ============================================================

export default function SignUpPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Build the dynamic step list based on insurance type selection
  const steps = React.useMemo(() => {
    const list = [...BASE_STEPS];
    if (formData.insuranceType === 'car' || formData.insuranceType === 'both') {
      list.push(CAR_STEP);
    }
    if (formData.insuranceType === 'home' || formData.insuranceType === 'both') {
      list.push(HOME_STEP);
    }
    list.push(...FINAL_STEPS);
    return list;
  }, [formData.insuranceType]);

  const currentStep = steps[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === steps.length - 1;
  const isValid = validateStep(currentStep?.key, formData);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (!isLast) {
      setCurrentStepIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    if (!isFirst) {
      setCurrentStepIndex((i) => i - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = () => {
    console.log('Sign up form submitted:', formData);
    navigate('/dashboard');
  };

  const handleEditStep = (stepKey) => {
    const idx = steps.findIndex((s) => s.key === stepKey);
    if (idx !== -1) {
      setCurrentStepIndex(idx);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // If insurance type changes, clamp currentStepIndex to valid range
  useEffect(() => {
    if (currentStepIndex >= steps.length) {
      setCurrentStepIndex(steps.length - 1);
    }
  }, [steps, currentStepIndex]);

  const renderStep = () => {
    switch (currentStep?.key) {
      case 'personal':
        return <PersonalInfoStep formData={formData} onChange={handleChange} />;
      case 'address':
        return <AddressStep formData={formData} onChange={handleChange} />;
      case 'insurance-type':
        return <InsuranceTypeStep formData={formData} onChange={handleChange} />;
      case 'car-details':
        return <CarDetailsStep formData={formData} onChange={handleChange} />;
      case 'home-details':
        return <HomeDetailsStep formData={formData} onChange={handleChange} />;
      case 'coverage':
        return <CoverageStep formData={formData} onChange={handleChange} />;
      case 'review':
        return <ReviewStep formData={formData} steps={steps} onEditStep={handleEditStep} />;
      default:
        return null;
    }
  };

  return (
    <div className="signup-page">
      <Grid fullWidth>
        <Column lg={{ span: 10, offset: 3 }} md={8} sm={4}>
          {/* Page Header */}
          <div className="signup-header">
            <h1 className="signup-header__title">Get a Quote</h1>
            <p className="signup-header__subtitle">Set up your InsureCo account in just a few steps.</p>
          </div>

          {/* Progress Tracker */}
          <div className="signup-progress">
            <StepBreadcrumb steps={steps} currentIndex={currentStepIndex} />
          </div>

          {/* Step Card */}
          <div className="signup-card">
            {renderStep()}

            {/* Navigation */}
            <div className="signup-nav">
              {!isFirst && (
                <Button
                  kind="secondary"
                  renderIcon={ArrowLeft}
                  iconDescription="Back"
                  onClick={handleBack}
                  className="signup-nav__back"
                >
                  Back
                </Button>
              )}
              <div className="signup-nav__spacer" />
              {!isLast ? (
                <Button
                  kind="primary"
                  renderIcon={ArrowRight}
                  iconDescription="Next"
                  onClick={handleNext}
                  disabled={!isValid}
                  className="signup-nav__next"
                >
                  Next
                </Button>
              ) : (
                <Button
                  kind="primary"
                  renderIcon={Checkmark}
                  iconDescription="Complete Sign Up"
                  onClick={handleSubmit}
                  className="signup-nav__submit"
                >
                  Complete Sign Up
                </Button>
              )}
            </div>
          </div>

          {/* Step Counter */}
          <p className="signup-step-counter">
            Step {currentStepIndex + 1} of {steps.length}
          </p>
        </Column>
      </Grid>
    </div>
  );
}
