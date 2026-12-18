<template>
    <FluxFlow :padding="21">
        <FluxFlowNode id="dashed-top" :x="0" :y="0">
            <FluxFlowCard title="Dashed"/>
        </FluxFlowNode>
        <FluxFlowNode id="dashed-bottom" :x="0" :y="210">
            <FluxFlowCard title="Target"/>
        </FluxFlowNode>

        <FluxFlowNode id="dotted-top" :x="360" :y="0">
            <FluxFlowCard title="Dotted"/>
        </FluxFlowNode>
        <FluxFlowNode id="dotted-bottom" :x="360" :y="210">
            <FluxFlowCard title="Target"/>
        </FluxFlowNode>

        <FluxFlowConnection is-animated is-dashed from="dashed-top" to="dashed-bottom" color="primary"/>
        <FluxFlowConnection is-animated is-dotted from="dotted-top" to="dotted-bottom" color="info"/>
    </FluxFlow>
</template>

<script
    setup
    lang="ts">
    import { FluxFlow, FluxFlowCard, FluxFlowConnection, FluxFlowNode } from '@flux-ui/flow';
</script>
