export interface GSTBreakdown {
  subtotalPaise: number;
  gstPaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  isInterState: boolean;
}

export interface CartLine {
  pricePaise: number;
  quantity: number;
  gstRate: number;
}

const SELLER_STATE_CODE = 'MH';

export const computeGST = (
  lines: CartLine[],
  buyerStateCode: string
): GSTBreakdown => {
  const isInterState = buyerStateCode !== SELLER_STATE_CODE;
  let subtotalPaise = 0;
  let gstPaise = 0;

  for (const line of lines) {
    const lineTotal = line.pricePaise * line.quantity;
    const lineGst = Math.round((lineTotal * line.gstRate) / 100);
    subtotalPaise += lineTotal;
    gstPaise += lineGst;
  }

  if (isInterState) {
    return {
      subtotalPaise,
      gstPaise,
      cgstPaise: 0,
      sgstPaise: 0,
      igstPaise: gstPaise,
      isInterState: true,
    };
  }

  const half = Math.round(gstPaise / 2);
  return {
    subtotalPaise,
    gstPaise,
    cgstPaise: half,
    sgstPaise: gstPaise - half,
    igstPaise: 0,
    isInterState: false,
  };
};

export const pincodeToStateCode = (pincode: string): string => {
  const first = parseInt(pincode.slice(0, 2), 10);
  if (first >= 40 && first <= 44) return 'MH';
  if (first >= 11 && first <= 13) return 'DL';
  if (first >= 56 && first <= 59) return 'KA';
  if (first >= 60 && first <= 64) return 'TN';
  if (first >= 70 && first <= 74) return 'WB';
  if (first >= 50 && first <= 53) return 'TS';
  if (first >= 20 && first <= 28) return 'UP';
  if (first >= 30 && first <= 34) return 'RJ';
  if (first >= 36 && first <= 39) return 'GJ';
  return 'OTHER';
};

export const computeShipping = (subtotalPaise: number): number => {
  if (subtotalPaise >= 200000) return 0;
  return 9900;
};
