import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export const useSearch = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [searchState, setSearchState] = useState({
    keyword: searchParams.get('keyword') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    page: parseInt(searchParams.get('page')) || 1,
    limit: 10
  });

  // ✅ FIX 1: Dùng useRef để debounce ổn định, không tạo lại mỗi render
  const debounceTimer = useRef(null);

  const navigateToSearch = useCallback((params) => {
    const queryParams = new URLSearchParams();
    if (params.keyword) queryParams.set('keyword', params.keyword);
    if (params.minPrice) queryParams.set('minPrice', params.minPrice);
    if (params.maxPrice) queryParams.set('maxPrice', params.maxPrice);
    queryParams.set('page', (params.page || 1).toString());
    queryParams.set('limit', (params.limit || 10).toString());
    navigate(`/search?${queryParams.toString()}`, { replace: false });
  }, [navigate]);

  // ✅ FIX 2: handleSearch ổn định, debounce qua ref
  const handleSearch = useCallback((params) => {
    const newParams = { ...searchState, ...params, page: 1 };
    setSearchState(newParams);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      navigateToSearch(newParams);
    }, 300);
  }, [searchState, navigateToSearch]);

  const updateSearchParams = useCallback((params) => {
    setSearchState(prev => ({ ...prev, ...params }));
  }, []);

  // ✅ FIX 3: Sửa typo maxMaxPrice → maxPrice
  useEffect(() => {
    setSearchState({
      keyword: searchParams.get('keyword') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',   // ← typo đã fix
      page: parseInt(searchParams.get('page')) || 1,
      limit: 10
    });
  }, [searchParams]);

  // Cleanup timer khi unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  return {
    searchState,
    handleSearch,
    updateSearchParams
  };
};