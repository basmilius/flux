<template>
    <div style="height: 390px">
        <FluxFlow is-interactive start="review" :padding="21" background="dots">
            <FluxFlowNode id="trigger" :x="210" :y="0">
                <FluxFlowTriggerCard title="Payment Received"/>
            </FluxFlowNode>

            <FluxFlowNode id="check" :x="210" :y="216">
                <FluxFlowConditionCard title="Amount over €1,000?"/>
            </FluxFlowNode>

            <FluxFlowNode id="review" :x="0" :y="426">
                <FluxFlowActionCard title="Manual Review" icon="gauge" color="warning"/>
            </FluxFlowNode>

            <FluxFlowNode id="approve" :x="420" :y="426">
                <FluxFlowActionCard title="Auto-approve" icon="circle-check" color="success"/>
            </FluxFlowNode>

            <FluxFlowConnection from="trigger" to="check"/>
            <FluxFlowConnection from="check" to="review" label="Yes"/>
            <FluxFlowConnection from="check" to="approve" label="No"/>
        </FluxFlow>
    </div>
</template>

<script
    setup
    lang="ts">
    import { FluxFlow, FluxFlowActionCard, FluxFlowConditionCard, FluxFlowConnection, FluxFlowNode, FluxFlowTriggerCard } from '@flux-ui/flow';
</script>
