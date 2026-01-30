// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract HealthcareData is AccessControl, ReentrancyGuard {
    bytes32 public constant HOSPITAL_ROLE = keccak256("HOSPITAL_ROLE");
    bytes32 public constant BLOOD_STAFF_ROLE = keccak256("BLOOD_STAFF_ROLE");

    struct DataRecord {
        bytes32 dataHash;
        address updatedBy;
        uint256 timestamp;
        string dataType; // "bed", "blood", "booking"
        bool isActive;
    }

    mapping(bytes32 => DataRecord) public dataRecords;
    mapping(address => uint256) public hospitalRecordCount;
    
    bytes32[] public allRecords;

    event DataStored(
        bytes32 indexed dataHash,
        address indexed updatedBy,
        string dataType,
        uint256 timestamp
    );

    event DataVerified(
        bytes32 indexed dataHash,
        address indexed verifier,
        bool isValid
    );

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    function storeData(
        string memory data,
        string memory dataType
    ) external onlyRole(HOSPITAL_ROLE) returns (bytes32) {
        bytes32 dataHash = keccak256(abi.encodePacked(data));
        
        require(!dataRecords[dataHash].isActive, "Data already exists");

        dataRecords[dataHash] = DataRecord({
            dataHash: dataHash,
            updatedBy: msg.sender,
            timestamp: block.timestamp,
            dataType: dataType,
            isActive: true
        });

        allRecords.push(dataHash);
        hospitalRecordCount[msg.sender]++;

        emit DataStored(dataHash, msg.sender, dataType, block.timestamp);
        return dataHash;
    }

    function verifyData(bytes32 dataHash) external view returns (bool) {
        return dataRecords[dataHash].isActive;
    }

    function getDataRecord(bytes32 dataHash) external view returns (DataRecord memory) {
        require(dataRecords[dataHash].isActive, "Data record not found");
        return dataRecords[dataHash];
    }

    function addHospital(address hospital) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(HOSPITAL_ROLE, hospital);
    }

    function addBloodStaff(address staff) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(BLOOD_STAFF_ROLE, staff);
    }

    function getTotalRecords() external view returns (uint256) {
        return allRecords.length;
    }

    function getRecordsByHospital(address hospital) external view returns (uint256) {
        return hospitalRecordCount[hospital];
    }
}