import { useDismissableMenu } from "@hirelens/client-utils/use-dismissable-menu";
import { useIndianCitiesList } from "@hirelens/geo-data/use-indian-cities-list";
import { X } from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { IconButton } from "@/components/primitives/icon-button";
import { MenuItemButton } from "@/components/primitives/menu-item-button";
import { TextField } from "@/components/primitives/text-field";
import { filterCitiesByQuery } from "@/utils/filter/city-suggestions";

interface LocationInputFieldProps {
  selectedLocations: string[];
  onSelectedLocationsChange: (locations: string[]) => void;
  error?: string;
}

const LocationInputField: React.FC<LocationInputFieldProps> = ({
  selectedLocations,
  onSelectedLocationsChange,
  error,
}) => {
  const [inputValue, setInputValue] = useState("");
  const {
    menuRef: dropdownRef,
    toggleRef,
    open: islocationOpen,
    setOpen: setIslocationOpen,
    onKeyDown: handleLocationMenuKeyDown,
  } = useDismissableMenu<HTMLDivElement, HTMLInputElement>(false);
  const indianCitiesList = useIndianCitiesList();

  const filteredCities = useMemo(
    () => filterCitiesByQuery(indianCitiesList, inputValue, selectedLocations),
    [inputValue, indianCitiesList, selectedLocations]
  );

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setIslocationOpen(true);
  };

  const addLocation = (city: string) => {
    if (!selectedLocations.includes(city)) {
      onSelectedLocationsChange([...selectedLocations, city]);
    }
    setInputValue("");
    setIslocationOpen(false);
  };

  const removeLocation = (city: string) => {
    onSelectedLocationsChange(
      selectedLocations.filter((location) => location !== city)
    );
  };

  return (
    <div className="mt-6" onKeyDown={handleLocationMenuKeyDown} role="none">
      <h2 className="mb-2 font-semibold text-fg text-sm">
        Job Location <span className="text-danger-600">*</span>
      </h2>

      <div className="flex w-full focus:outline-none">
        <TextField
          aria-label="Add Job Location"
          invalid={Boolean(error)}
          onChange={handleLocationChange}
          onFocus={() => setIslocationOpen(true)}
          placeholder="Add Job Location"
          ref={toggleRef}
          type="text"
          value={inputValue}
          variant="pill"
        />
      </div>
      <div>
        <div className="relative" ref={dropdownRef}>
          {islocationOpen && filteredCities.length > 0 && (
            <div className="absolute top-0 z-50 mt-2 w-full max-w-100 rounded-xl border border-border bg-white shadow-lg">
              <ul className="max-h-60 overflow-y-auto overflow-x-hidden px-4 py-1">
                {filteredCities.map((city) => (
                  <li className="border-b last:border-none" key={city}>
                    <MenuItemButton onClick={() => addLocation(city)}>
                      {city}
                    </MenuItemButton>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {islocationOpen &&
            inputValue.length > 2 &&
            filteredCities.length === 0 && (
              <div className="absolute top-0 z-50 mt-2 w-50 rounded-xl border border-border bg-white p-4 text-center text-fg-muted text-sm shadow-lg">
                No results found
              </div>
            )}
        </div>
      </div>
      <div className="mt-4">
        <div className="mt-0 flex flex-wrap items-center gap-2">
          {selectedLocations?.map((city) => (
            <div
              className="flex items-center justify-center gap-1.5 rounded-full border border-brand-200 bg-brand-100 px-4 py-2 text-brand-800 shadow-sm transition-colors duration-200 hover:bg-brand-200"
              key={city}
            >
              <span className="font-medium text-brand-900 text-sm">{city}</span>
              <IconButton
                label={`Remove ${city}`}
                onClick={() => removeLocation(city)}
                size="xs"
                type="button"
              >
                <X aria-hidden="true" className="text-brand-500" size={12} />
              </IconButton>
            </div>
          ))}
        </div>
      </div>
      <div className="flex w-full justify-between">
        {!!error && (
          <p className="ml-2 font-medium text-danger-600 text-xs">{error}</p>
        )}
      </div>
    </div>
  );
};

export { LocationInputField as LocationInput2 };
