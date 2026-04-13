'use client';

import { Recipient } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Upload, UserPlus, X } from 'lucide-react';
import Papa from 'papaparse';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';

interface RecipientSelectorProps {
  selectedRecipients: Recipient[];
  onChange: (recipients: Recipient[]) => void;
}

export function RecipientSelector({
  selectedRecipients,
  onChange
}: RecipientSelectorProps) {
  const [inputValue, setInputValue] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [availableRecipients, setAvailableRecipients] = useState<Recipient[]>(
    []
  );
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter available recipients based on input
  const filteredRecipients = useMemo(() => {
    const search = inputValue.toLowerCase().trim();
    if (!search)
      return availableRecipients.filter(
        (r) =>
          !selectedRecipients.some((selected) => selected.email === r.email)
      );

    return availableRecipients.filter(
      (r) =>
        (r.email.toLowerCase().includes(search) ||
          r.name?.toLowerCase().includes(search)) &&
        !selectedRecipients.some((selected) => selected.email === r.email)
    );
  }, [inputValue, availableRecipients, selectedRecipients]);

  // Handle manual addition
  const addRecipient = (recipient: Recipient) => {
    if (!selectedRecipients.some((r) => r.email === recipient.email)) {
      onChange([...selectedRecipients, recipient]);
    }
    setInputValue('');
    setIsDropdownOpen(false);
  };

  const removeRecipient = (email: string) => {
    onChange(selectedRecipients.filter((r) => r.email !== email));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputValue) {
      e.preventDefault();
      // Simple email validation regex
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailRegex.test(inputValue)) {
        addRecipient({ email: inputValue });
      }
    } else if (
      e.key === 'Backspace' &&
      !inputValue &&
      selectedRecipients.length > 0
    ) {
      removeRecipient(selectedRecipients[selectedRecipients.length - 1].email);
    }
  };

  const processParsedData = (data: any[]) => {
    console.log('processParsedData', data);
    const newRecipients: Recipient[] = data
      .filter((row) => row.email || row.Email || row.EMAIL)
      .map((row) => ({
        email: (row.email || row.Email || row.EMAIL).toString().trim(),
        name: (row.name || row.Name || row.firstName || row.FirstName || '')
          .toString()
          .trim()
      }));

    // Add unique recipients to available list
    setAvailableRecipients((prev) => {
      const combined = [...prev, ...newRecipients];
      const unique = Array.from(
        new Map(combined.map((r) => [r.email, r])).values()
      );
      return unique;
    });

    const combinedSelected = [...selectedRecipients, ...newRecipients];
    const uniqueSelected = Array.from(
      new Map(combinedSelected.map((r) => [r.email, r])).values()
    );
    onChange(uniqueSelected);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.csv')) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          processParsedData(results.data as any[]);
        }
      });
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        processParsedData(data as any[]);
      };
      reader.readAsBinaryString(file);
    }

    // Reset input value to allow re-uploading the same file
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full group border-b border-gray-200 dark:border-zinc-800 focus-within:border-blue-500 dark:focus-within:border-blue-400 transition-colors">
      <div className="flex items-start p-2 gap-2 max-h-[130px] overflow-y-auto custom-scrollbar">
        <span className="text-gray-500 dark:text-zinc-400 text-sm font-medium mt-1.5 shrink-0">
          To
        </span>

        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          {selectedRecipients.map((recipient) => (
            <div
              key={recipient.email}
              className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 bg-gray-100 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-full text-sm animate-in fade-in zoom-in duration-200"
            >
              <span className="text-gray-700 dark:text-zinc-200 hover:max-w-none max-w-[150px] truncate">
                {recipient.name || recipient.email}
              </span>
              <button
                onClick={() => removeRecipient(recipient.email)}
                className="p-0.5 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-full transition-colors"
                title="Remove"
              >
                <X size={14} className="text-gray-500" />
              </button>
            </div>
          ))}

          <input
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setIsDropdownOpen(true);
            }}
            onFocus={() => setIsDropdownOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={selectedRecipients.length === 0 ? 'Recipients' : ''}
            className="flex-1 min-w-[120px] py-1.5 bg-transparent border-none outline-none text-sm dark:text-zinc-100"
          />
        </div>

        <div className="sticky top-0 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-all"
            title="Import from CSV or Excel"
          >
            <Upload size={18} />
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx"
        className="hidden"
        onChange={handleFileUpload}
      />

      {isDropdownOpen && (inputValue || filteredRecipients.length > 0) && (
        <div
          ref={dropdownRef}
          className="absolute z-50 mt-1 w-full max-h-60 overflow-y-auto bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg shadow-xl animate-in slide-in-from-top-2 duration-200"
        >
          {filteredRecipients.length > 0 ? (
            <div className="py-1">
              {filteredRecipients.map((recipient) => (
                <button
                  key={recipient.email}
                  onClick={() => addRecipient(recipient)}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-left transition-colors"
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-sm dark:text-zinc-200">
                      {recipient.name || recipient.email.split('@')[0]}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-zinc-400">
                      {recipient.email}
                    </span>
                  </div>
                  <UserPlus
                    size={16}
                    className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                </button>
              ))}
            </div>
          ) : (
            inputValue && (
              <div className="p-4 text-center">
                <p className="text-sm text-gray-500 dark:text-zinc-400">
                  Press Enter to add{' '}
                  <span className="font-semibold text-blue-500">
                    "{inputValue}"
                  </span>
                </p>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
