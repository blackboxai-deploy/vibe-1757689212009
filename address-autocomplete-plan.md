# Address Autocomplete Implementation Plan

## Overview
Implement real-time address suggestions for pickup and dropoff address fields in the MatchingForm component using OpenStreetMap Nominatim API.

## Requirements Analysis
- Current form has pickup and dropoff address inputs with "Find Location" buttons
- Need to add autocomplete dropdown suggestions as user types
- Should debounce API calls to avoid excessive requests
- Should handle loading states and error cases
- Should maintain existing location coordinate functionality

## Implementation Steps

### Phase 1: Setup and Dependencies
1. **Install Required Dependencies**
   - Add debouncing utility (use-debounce or custom hook)
   - No additional external dependencies needed (will use fetch for API calls)

2. **Create Geocoding Service**
   - Create `src/lib/geocoding.ts` for API integration
   - Implement address search functionality
   - Handle API responses and error cases

### Phase 2: UI Components
3. **Create AddressAutocomplete Component**
   - Create `src/components/ui/address-autocomplete.tsx`
   - Implement dropdown with suggestions
   - Handle keyboard navigation (arrow keys, enter, escape)
   - Style with Tailwind CSS to match existing design

4. **Create Custom Hook**
   - Create `src/hooks/use-address-search.ts`
   - Handle debounced API calls
   - Manage loading and error states
   - Cache recent searches

### Phase 3: Integration
5. **Update MatchingForm Component**
   - Replace existing input fields with AddressAutocomplete components
   - Maintain existing form validation
   - Keep "Find Location" button functionality as fallback
   - Update form state management

6. **Styling and UX**
   - Ensure dropdown appears above other elements (z-index)
   - Add loading indicators
   - Handle empty states and error messages
   - Ensure mobile responsiveness

### Phase 4: Testing and Optimization
7. **Testing**
   - Test autocomplete functionality
   - Verify form submission works correctly
   - Test keyboard navigation
   - Test on mobile devices

8. **Performance Optimization**
   - Implement request cancellation for outdated searches
   - Add caching for repeated searches
   - Optimize re-renders

## Technical Specifications

### API Integration
- Use OpenStreetMap Nominatim API (free, no API key required)
- Endpoint: `https://nominatim.openstreetmap.org/search`
- Debounce delay: 300ms
- Minimum query length: 3 characters

### Component Structure
```
AddressAutocomplete
├── Input field
├── Dropdown container
│   ├── Loading state
│   ├── Suggestion items
│   └── No results message
└── Error handling
```

### State Management
- Query string
- Suggestions array
- Loading state
- Selected suggestion
- Error state

## Files to Create/Modify

### New Files
- `src/lib/geocoding.ts` - Geocoding API service
- `src/components/ui/address-autocomplete.tsx` - Autocomplete component
- `src/hooks/use-address-search.ts` - Custom hook for address search

### Modified Files
- `src/components/matching/MatchingForm.tsx` - Integrate autocomplete components

## Success Criteria
- Users see address suggestions within 300ms of typing
- Suggestions are relevant and accurate
- Keyboard navigation works smoothly
- Form submission maintains existing functionality
- Component is responsive and accessible
- No excessive API calls (proper debouncing)
