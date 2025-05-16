export default function () {
    const upgradeModalState = useState<boolean>('upgrade-modal-state', () => false);
    upgradeModalState.value = true;
}