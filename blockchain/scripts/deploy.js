const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying HealthcareData contract...");

  const HealthcareData = await ethers.getContractFactory("HealthcareData");
  const healthcareData = await HealthcareData.deploy();

  await healthcareData.waitForDeployment();

  const contractAddress = await healthcareData.getAddress();
  console.log("HealthcareData deployed to:", contractAddress);

  // Save contract address and ABI
  const fs = require("fs");
  const contractInfo = {
    address: contractAddress,
    abi: HealthcareData.interface.format('json')
  };

  fs.writeFileSync(
    "../backend/contracts/HealthcareData.json",
    JSON.stringify(contractInfo, null, 2)
  );

  console.log("Contract info saved to backend/contracts/HealthcareData.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });