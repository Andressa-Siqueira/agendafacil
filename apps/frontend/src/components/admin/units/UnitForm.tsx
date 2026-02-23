'use client';

import { useState, useEffect } from 'react';
import { Loader2, Search, MapPin } from 'lucide-react';
import type { Unit, UnitFormData } from '@/types/unit';

interface UnitFormProps {
  unit?: Unit | null;
  onSubmit: (data: UnitFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function UnitForm({ unit, onSubmit, onCancel, isLoading = false }: UnitFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSearchingCep, setIsSearchingCep] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState<UnitFormData>({
    name: '',
    description: '',
    phone: '',
    email: '',
    address_zipcode: '',
    address_street: '',
    address_number: '',
    address_complement: '',
    address_neighborhood: '',
    address_city: '',
    address_state: '',
    is_active: true,
  });

  useEffect(() => {
    if (unit) {
      setFormData({
        name: unit.name || '',
        description: unit.description || '',
        phone: unit.phone || '',
        email: unit.email || '',
        address_zipcode: unit.address_zipcode || '',
        address_street: unit.address_street || '',
        address_number: unit.address_number || '',
        address_complement: unit.address_complement || '',
        address_neighborhood: unit.address_neighborhood || '',
        address_city: unit.address_city || '',
        address_state: unit.address_state || '',
        is_active: unit.is_active,
      });
    }
  }, [unit]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    // Validate name
    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    } else if (formData.name.length > 255) {
      newErrors.name = 'Nome deve ter no máximo 255 caracteres';
    }

    // Validate email
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'E-mail inválido';
    }

    // Validate phone (Brazilian format)
    if (formData.phone) {
      const cleanPhone = formData.phone.replace(/\D/g, '');
      if (cleanPhone.length > 0 && cleanPhone.length < 10) {
        newErrors.phone = 'Telefone inválido';
      }
    }

    // Validate CEP (Brazilian format: 00000-000 or 00000000)
    if (formData.address_zipcode) {
      const cleanCep = formData.address_zipcode.replace(/\D/g, '');
      if (cleanCep.length > 0 && cleanCep.length !== 8) {
        newErrors.address_zipcode = 'CEP inválido (deve ter 8 dígitos)';
      }
    }

    // Validate state (2 characters)
    if (formData.address_state && formData.address_state.length !== 2) {
      newErrors.address_state = 'Estado deve ter 2 caracteres (UF)';
    }

    // Validate description length
    if (formData.description && formData.description.length > 1000) {
      newErrors.description = 'Descrição deve ter no máximo 1000 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatCep = (value: string): string => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 5) return digits;
    if (digits.length <= 8) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    return digits.slice(0, 8);
  };

  const searchAddressByCep = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, '');
    
    if (cleanCep.length !== 8) {
      setErrors(prev => ({ ...prev, address_zipcode: 'CEP deve ter 8 dígitos' }));
      return;
    }

    setIsSearchingCep(true);
    setErrors(prev => ({ ...prev, address_zipcode: '' }));

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await response.json();

      if (data.erro) {
        setErrors(prev => ({ ...prev, address_zipcode: 'CEP não encontrado' }));
        return;
      }

      // Cast to any to handle Portuguese property names from ViaCEP
      const cepData = data as any;

      setFormData(prev => ({
        ...prev,
        address_street: cepData.logradouro || prev.address_street,
        address_neighborhood: cepData.bairro || prev.address_neighborhood,
        address_city: cepData.localidade || cepData.locality || prev.address_city,
        address_state: cepData.uf || prev.address_state,
      }));
    } catch (error) {
      console.error('Error searching CEP:', error);
      setErrors(prev => ({ ...prev, address_zipcode: 'Erro ao buscar CEP' }));
    } finally {
      setIsSearchingCep(false);
    }
  };

  const handleCepKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchAddressByCep(formData.address_zipcode);
    }
  };

  const handleCepBlur = () => {
    const cleanCep = formData.address_zipcode.replace(/\D/g, '');
    if (cleanCep.length === 8) {
      searchAddressByCep(formData.address_zipcode);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    // Format CEP as user types
    if (name === 'address_zipcode') {
      setFormData(prev => ({
        ...prev,
        [name]: formatCep(value)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
      }));
    }
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (error?: string) => `
    w-full px-3 py-2 border rounded-lg text-sm
    bg-white dark:bg-gray-800
    border-gray-300 dark:border-gray-600
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
    disabled:opacity-50 disabled:cursor-not-allowed
    ${error ? 'border-red-500' : ''}
  `;

  const labelClass = `
    block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1
  `;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Informações Básicas
        </h3>
        
        <div>
          <label htmlFor="name" className={labelClass}>
            Nome da Unidade <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Ex: Unidade Centro"
            disabled={isSubmitting || isLoading}
            className={inputClass(errors.name)}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-500">{errors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Descrição
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Descrição da unidade..."
            disabled={isSubmitting || isLoading}
            rows={3}
            className={inputClass(errors.description)}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-500">{errors.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="phone" className={labelClass}>
              Telefone
            </label>
            <input
              type="text"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="(00) 00000-0000"
              disabled={isSubmitting || isLoading}
              className={inputClass(errors.phone)}
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-500">{errors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              E-mail
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="unidade@exemplo.com"
              disabled={isSubmitting || isLoading}
              className={inputClass(errors.email)}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-500">{errors.email}</p>
            )}
          </div>
        </div>
      </div>

      {/* Address */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Endereço
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="col-span-1 relative">
            <label htmlFor="address_zipcode" className={labelClass}>
              CEP
            </label>
            <div className="relative">
              <input
                type="text"
                id="address_zipcode"
                name="address_zipcode"
                value={formData.address_zipcode}
                onChange={handleChange}
                onKeyDown={handleCepKeyDown}
                onBlur={handleCepBlur}
                placeholder="00000-000"
                maxLength={9}
                disabled={isSubmitting || isLoading || isSearchingCep}
                className={inputClass(errors.address_zipcode) + ' pr-10'}
              />
              <button
                type="button"
                onClick={() => searchAddressByCep(formData.address_zipcode)}
                disabled={isSubmitting || isLoading || isSearchingCep}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-blue-600 hover:text-blue-700 disabled:opacity-50"
                title="Buscar CEP"
              >
                {isSearchingCep ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.address_zipcode && (
              <p className="mt-1 text-sm text-red-500">{errors.address_zipcode}</p>
            )}
          </div>

          <div className="col-span-2">
            <label htmlFor="address_street" className={labelClass}>
              Logradouro
            </label>
            <input
              type="text"
              id="address_street"
              name="address_street"
              value={formData.address_street}
              onChange={handleChange}
              placeholder="Rua/Avenida"
              disabled={isSubmitting || isLoading}
              className={inputClass()}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="address_number" className={labelClass}>
              Número
            </label>
            <input
              type="text"
              id="address_number"
              name="address_number"
              value={formData.address_number}
              onChange={handleChange}
              placeholder="123"
              disabled={isSubmitting || isLoading}
              className={inputClass()}
            />
          </div>

          <div>
            <label htmlFor="address_complement" className={labelClass}>
              Complemento
            </label>
            <input
              type="text"
              id="address_complement"
              name="address_complement"
              value={formData.address_complement}
              onChange={handleChange}
              placeholder="Sala 1"
              disabled={isSubmitting || isLoading}
              className={inputClass()}
            />
          </div>

          <div>
            <label htmlFor="address_neighborhood" className={labelClass}>
              Bairro
            </label>
            <input
              type="text"
              id="address_neighborhood"
              name="address_neighborhood"
              value={formData.address_neighborhood}
              onChange={handleChange}
              placeholder="Centro"
              disabled={isSubmitting || isLoading}
              className={inputClass()}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="col-span-2">
            <label htmlFor="address_city" className={labelClass}>
              Cidade
            </label>
            <input
              type="text"
              id="address_city"
              name="address_city"
              value={formData.address_city}
              onChange={handleChange}
              placeholder="São Paulo"
              disabled={isSubmitting || isLoading}
              className={inputClass()}
            />
          </div>

          <div>
            <label htmlFor="address_state" className={labelClass}>
              Estado
            </label>
            <input
              type="text"
              id="address_state"
              name="address_state"
              value={formData.address_state}
              onChange={handleChange}
              placeholder="SP"
              maxLength={2}
              disabled={isSubmitting || isLoading}
              className={inputClass(errors.address_state)}
            />
            {errors.address_state && (
              <p className="mt-1 text-sm text-red-500">{errors.address_state}</p>
            )}
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="is_active"
          name="is_active"
          checked={formData.is_active}
          onChange={handleChange}
          disabled={isSubmitting || isLoading}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <label htmlFor="is_active" className="text-sm text-gray-700 dark:text-gray-300">
          Unidade ativa
        </label>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting || isLoading}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting || isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {unit ? 'Salvar Alterações' : 'Criar Unidade'}
        </button>
      </div>
    </form>
  );
}
