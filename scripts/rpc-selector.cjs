import { ethers } from "ethers";

/**
 * รายชื่อ RPC Endpoints ที่ต้องการตรวจสอบ
 */
const rpcEndpoints: string[] = [
  "https://rpc.meechain.run.place",
  "https://ritual-chain--praphaprawanta.replit.app",
  "https://rpc-testnet.meechain.io",
  "http://127.0.0.1:8545",
  "https://5617d570-5529-4af4-a094-326f4dc0a7a7-00-2l6ggkxwpanxa.pike.replit.dev"  // Local Hardhat Node
];

interface RPCResult {
  url: string;
  latency: number;
  provider?: ethers.JsonRpcProvider;
  error?: any;
}

/**
 * ฟังก์ชันสำหรับค้นหา RPC ที่ตอบสนองเร็วที่สุด
 * @param timeout ระยะเวลาสูงสุดที่รอแต่ละ Node (มิลลิวินาที)
 */
export async function getFastestProvider(timeout: number = 5000): Promise<ethers.JsonRpcProvider> {
  console.log("⚡ เริ่มการทดสอบความเร็ว RPC (Latency Race)...");

  const checkPromises = rpcEndpoints.map(async (url): Promise<RPCResult> => {
    const start = performance.now();
    
    try {
      // สร้าง Promise สำหรับการตรวจสอบ Network
      const provider = new ethers.JsonRpcProvider(url, undefined, { staticNetwork: true });
      
      // ใช้ Promise.race เพื่อทำ Timeout
      const fetchPromise = provider.getBlockNumber();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Timeout")), timeout)
      );

      await Promise.race([fetchPromise, timeoutPromise]);

      const end = performance.now();
      const latency = end - start;

      console.log(`⏱️ ${url.padEnd(35)} : ${latency.toFixed(2)}ms`);
      return { url, latency, provider };
    } catch (err) {
      console.log(`❌ ${url.padEnd(35)} : Offline/Timeout`);
      return { url, latency: Infinity, error: err };
    }
  });

  const results = await Promise.all(checkPromises);

  // กรองเฉพาะตัวที่ใช้งานได้และเรียงตามความเร็ว
  const successfulNodes = results
    .filter((res): res is RPCResult & { provider: ethers.JsonRpcProvider } => 
      res.latency !== Infinity && res.provider !== undefined
    )
    .sort((a, b) => a.latency - b.latency);

  if (successfulNodes.length === 0) {
    throw new Error("❌ ไม่พบ RPC ที่ใช้งานได้ในขณะนี้ กรุณาตรวจสอบอินเทอร์เน็ตหรือ URL");
  }

  const bestNode = successfulNodes[0];
  console.log("--------------------------------------------------");
  console.log(`🏆 Winner: ${bestNode.url} (${bestNode.latency.toFixed(2)}ms)`);
  console.log("--------------------------------------------------");

  return bestNode.provider;
}

/**
 * ตัวอย่างการใช้งาน (Usage Example)
 * * async function run() {
 * const provider = await getFastestProvider();
 * const network = await provider.getNetwork();
 * console.log(`Connected to: ${network.name} (ChainID: ${network.chainId})`);
 * }
 */