import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { MeeCardABI, CONTRACT_ADDRESSES, CardData, CardRarity } from '../contracts/addresses';
import { useState, useEffect, useMemo } from 'react';

/**
 * Hook สำหรับอ่านข้อมูลการ์ดของ user
 */
export function useUserCards() {
  const { address } = useAccount();
  
  const { data: cardIds, isLoading, refetch } = useReadContract({
    address: CONTRACT_ADDRESSES.MeeCard as `0x${string}`,
    abi: MeeCardABI,
    functionName: 'getUserCards',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!CONTRACT_ADDRESSES.MeeCard && CONTRACT_ADDRESSES.MeeCard !== '',
    }
  });

  return {
    cardIds: (cardIds as bigint[]) || [],
    isLoading,
    refetch,
  };
}

/**
 * Hook สำหรับอ่านข้อมูลการ์ดแต่ละใบ
 */
export function useCardData(tokenId: bigint | undefined) {
  const { data: cardData, isLoading } = useReadContract({
    address: CONTRACT_ADDRESSES.MeeCard as `0x${string}`,
    abi: MeeCardABI,
    functionName: 'cardData',
    args: tokenId !== undefined ? [tokenId] : undefined,
    query: {
      enabled: tokenId !== undefined && !!CONTRACT_ADDRESSES.MeeCard && CONTRACT_ADDRESSES.MeeCard !== '0x0000000000000000000000000000000000000000',
    },
  });

  // Parse card data
  const card = useMemo(() => {
    if (!cardData) return null;
    return {
      rarity: (cardData as any)[0] as CardRarity,
      mintedAt: (cardData as any)[1] as bigint,
      ipfsHash: (cardData as any)[2] as string,
      isLocked: (cardData as any)[3] as boolean,
    };
  }, [cardData]);

  return {
    card,
    isLoading,
  };
}

/**
 * Hook สำหรับอ่านข้อมูลการ์ดทั้งหมดของ user พร้อม metadata
 */
export function useUserCardsWithData() {
  const { cardIds, isLoading: loadingIds, refetch } = useUserCards();
  const [cards, setCards] = useState<Array<{ tokenId: bigint; data: CardData | null }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  // สรุปค่า Ids เป็น string เพื่อใช้เปรียบเทียบความเปลี่ยนแปลง
  const currentIdsString = useMemo(() => 
    (cardIds || []).map(id => id.toString()).sort().join(','), 
    [cardIds]
  );

  useEffect(() => {
    // 1. ถ้ายังโหลด Ids อยู่ ให้เซ็ตเป็นกำลังโหลด
    if (loadingIds) {
      setIsLoading(true);
      return;
    }

    // 2. เปรียบเทียบข้อมูลปัจจุบันกับข้อมูลใน state
    setCards(prev => {
      const prevIdsInState = prev.map(p => p.tokenId.toString()).sort().join(',');
      
      if (prevIdsInState === currentIdsString) {
        return prev;
      }

      if (!cardIds || cardIds.length === 0) {
        return [];
      }

      return cardIds.map((tokenId) => ({
        tokenId,
        data: null,
      }));
    });
    
    setIsLoading(false);
  }, [currentIdsString, loadingIds]);

  return {
    cards,
    isLoading,
    refetch,
  };
}

/**
 * Hook สำหรับ mint การ์ดใหม่ (owner only)
 */
export function useMintCard() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const mintCard = async (
    to: `0x${string}`,
    rarity: CardRarity,
    ipfsHash: string
  ) => {
    return writeContract({
      address: CONTRACT_ADDRESSES.MeeCard as `0x${string}`,
      abi: MeeCardABI,
      functionName: 'mintCard',
      args: [to, rarity, ipfsHash],
    });
  };

  return {
    mintCard,
    hash,
    isPending,
    isConfirming,
    isSuccess,
    error,
  };
}
