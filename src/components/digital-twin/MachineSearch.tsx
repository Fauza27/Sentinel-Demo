import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface MachineSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function MachineSearch({ value, onChange }: MachineSearchProps) {
  return (
    <div className='relative w-full sm:w-72 mt-5'>
      <div className='absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground'>
        <Search className='h-4 w-4' />
      </div>
      <Input
        type='search'
        placeholder='Search by Product ID...'
        className='pl-9 w-full bg-card'
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}